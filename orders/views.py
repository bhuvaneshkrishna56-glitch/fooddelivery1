import uuid
from decimal import Decimal
from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from orders.models import Address, Cart, CartItem, Order, OrderItem, TrackingLog
from orders.serializers import (
    AddressSerializer,
    CartItemSerializer,
    CartSerializer,
    OrderSerializer,
    PlaceOrderSerializer,
)
from catalog.models import Coupon, Product
from core.permissions import IsRestaurantPartner, IsDeliveryPartner, IsAdmin


def get_or_create_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)


class CartViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def _get_cart(self, user):
        cart, _ = Cart.objects.get_or_create(user=user)
        return Cart.objects.prefetch_related(
            'items__product__restaurant', 'items__product__category'
        ).get(pk=cart.pk)

    def list(self, request):
        cart = self._get_cart(request.user)
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def add_item(self, request):
        cart = get_or_create_cart(request.user)
        product_id = request.data.get('product_id')
        quantity = int(request.data.get('quantity', 1))
        try:
            product = Product.objects.select_related('restaurant').get(id=product_id, is_available=True)
        except Product.DoesNotExist:
            return Response({'detail': 'Product not found.'}, status=404)
        if cart.restaurant and cart.restaurant != product.restaurant:
            return Response(
                {'detail': 'Can only order from one restaurant at a time. Clear cart first.'},
                status=400,
            )
        cart.restaurant = product.restaurant
        cart.save(update_fields=['restaurant'])
        item, created = CartItem.objects.get_or_create(cart=cart, product=product, saved_for_later=False)
        if not created:
            item.quantity += quantity
        else:
            item.quantity = quantity
        item.save()
        cart = self._get_cart(request.user)
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def update_item(self, request):
        cart = get_or_create_cart(request.user)
        item_id = request.data.get('item_id')
        quantity = int(request.data.get('quantity', 1))
        try:
            item = CartItem.objects.get(id=item_id, cart=cart)
        except CartItem.DoesNotExist:
            return Response({'detail': 'Item not found.'}, status=404)
        if quantity <= 0:
            item.delete()
        else:
            item.quantity = quantity
            item.save()
        if not cart.items.exists():
            cart.restaurant = None
            cart.save(update_fields=['restaurant'])
        cart = self._get_cart(request.user)
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def remove_item(self, request):
        cart = get_or_create_cart(request.user)
        CartItem.objects.filter(id=request.data.get('item_id'), cart=cart).delete()
        if not cart.items.exists():
            cart.restaurant = None
            cart.save(update_fields=['restaurant'])
        cart = self._get_cart(request.user)
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def clear(self, request):
        cart = get_or_create_cart(request.user)
        cart.items.all().delete()
        cart.restaurant = None
        cart.coupon = None
        cart.save()
        return Response({'message': 'Cart cleared.'})

    @action(detail=False, methods=['post'])
    def apply_coupon(self, request):
        cart = get_or_create_cart(request.user)
        code = request.data.get('code', '')
        try:
            coupon = Coupon.objects.get(code=code, is_active=True)
        except Coupon.DoesNotExist:
            return Response({'detail': 'Invalid coupon.'}, status=400)
        cart.coupon = coupon
        cart.save(update_fields=['coupon'])
        cart = self._get_cart(request.user)
        return Response(CartSerializer(cart).data)


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'restaurant':
            return Order.objects.filter(restaurant__owner=user).prefetch_related('items', 'tracking_logs')
        if user.role == 'delivery':
            return Order.objects.filter(delivery_assignment__partner__user=user).prefetch_related('items', 'tracking_logs')
        if user.role == 'admin' or user.is_superuser:
            return Order.objects.all().prefetch_related('items', 'tracking_logs')
        return Order.objects.filter(user=user).prefetch_related('items', 'tracking_logs')

    @action(detail=False, methods=['post'])
    def place(self, request):
        serializer = PlaceOrderSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        cart = serializer.validated_data['cart']
        address = serializer.validated_data['address']
        coupon_code = serializer.validated_data.get('coupon_code', '')
        discount = Decimal('0')
        coupon = None
        if coupon_code:
            try:
                coupon = Coupon.objects.get(code=coupon_code, is_active=True)
            except Coupon.DoesNotExist:
                pass
        order = Order.objects.create(
            order_number=f'FD{uuid.uuid4().hex[:8].upper()}',
            user=request.user,
            restaurant=cart.restaurant,
            address=address,
            delivery_slot=serializer.validated_data.get('delivery_slot', ''),
            delivery_fee=cart.restaurant.delivery_fee,
            coupon=coupon,
            coupon_code=coupon_code,
            notes=serializer.validated_data.get('notes', ''),
        )
        for item in cart.items.filter(saved_for_later=False):
            OrderItem.objects.create(
                order=order,
                product=item.product,
                product_name=item.product.name,
                product_price=item.product.effective_price,
                quantity=item.quantity,
                line_total=item.line_total,
            )
        if coupon:
            if coupon.discount_type == 'percent':
                discount = order.subtotal * coupon.discount_value / 100
                if coupon.max_discount:
                    discount = min(discount, coupon.max_discount)
            else:
                discount = coupon.discount_value
            coupon.used_count += 1
            coupon.save(update_fields=['used_count'])
        order.discount_amount = discount
        order.calculate_totals()
        order.save()
        TrackingLog.objects.create(order=order, status='pending', message='Order placed successfully.')
        cart.items.filter(saved_for_later=False).delete()
        cart.coupon = None
        if not cart.items.exists():
            cart.restaurant = None
        cart.save()
        return Response(OrderSerializer(order).data, status=201)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        order = self.get_object()
        if order.status not in ('pending', 'confirmed'):
            return Response({'detail': 'Order cannot be cancelled.'}, status=400)
        order.status = 'cancelled'
        order.cancelled_at = timezone.now()
        order.cancellation_reason = request.data.get('reason', '')
        order.save()
        TrackingLog.objects.create(order=order, status='cancelled', message='Order cancelled by customer.')
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        if new_status not in dict(Order.Status.choices):
            return Response({'detail': 'Invalid status.'}, status=400)
        order.status = new_status
        if new_status == 'delivered':
            order.delivered_at = timezone.now()
        order.save()
        TrackingLog.objects.create(
            order=order, status=new_status,
            message=request.data.get('message', f'Order status updated to {new_status}'),
            created_by=request.user,
        )
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=['post'])
    def reorder(self, request, pk=None):
        order = self.get_object()
        cart = get_or_create_cart(request.user)
        for item in order.items.all():
            if item.product and item.product.is_available:
                CartItem.objects.update_or_create(
                    cart=cart, product=item.product, saved_for_later=False,
                    defaults={'quantity': item.quantity},
                )
        cart.restaurant = order.restaurant
        cart.save()
        return Response(CartSerializer(cart).data)
