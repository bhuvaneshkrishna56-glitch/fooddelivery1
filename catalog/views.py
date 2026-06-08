from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from catalog.models import Coupon, Product, Wishlist
from catalog.serializers import (
    CouponSerializer,
    ProductCreateSerializer,
    ProductDetailSerializer,
    ProductListSerializer,
    WishlistSerializer,
)
from core.permissions import IsRestaurantPartner


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.filter(is_available=True).select_related('restaurant', 'category')
    permission_classes = [AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['restaurant', 'category', 'food_type', 'is_bestseller', 'is_featured']
    search_fields = ['name', 'description', 'restaurant__name']
    ordering_fields = ['price', 'rating', 'total_orders', 'created_at']
    lookup_field = 'slug'

    def get_queryset(self):
        if self.request.query_params.get('mine') == 'true' and self.request.user.is_authenticated:
            if self.request.user.role in ('restaurant', 'admin') or self.request.user.is_superuser:
                return Product.objects.filter(
                    restaurant__owner=self.request.user
                ).select_related('restaurant', 'category')
        return Product.objects.filter(is_available=True).select_related('restaurant', 'category')

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProductDetailSerializer
        if self.action in ('create', 'update', 'partial_update'):
            return ProductCreateSerializer
        return ProductListSerializer

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsRestaurantPartner()]
        return super().get_permissions()

    @action(detail=False, methods=['get'])
    def trending(self, request):
        qs = self.queryset.order_by('-total_orders')[:12]
        return Response(ProductListSerializer(qs, many=True).data)

    @action(detail=False, methods=['get'])
    def bestsellers(self, request):
        qs = self.queryset.filter(is_bestseller=True)[:12]
        return Response(ProductListSerializer(qs, many=True).data)

    @action(detail=False, methods=['get'])
    def recommended(self, request):
        qs = self.queryset.filter(is_featured=True).order_by('-rating')[:12]
        return Response(ProductListSerializer(qs, many=True).data)

    @action(detail=True, methods=['get'])
    def similar(self, request, slug=None):
        product = self.get_object()
        qs = Product.objects.filter(
            category=product.category, is_available=True
        ).exclude(id=product.id)[:8]
        return Response(ProductListSerializer(qs, many=True).data)


class CouponViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Coupon.objects.filter(is_active=True)
    serializer_class = CouponSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = 'code'

    @action(detail=True, methods=['post'])
    def validate_coupon(self, request, code=None):
        coupon = self.get_object()
        now = timezone.now()
        order_amount = float(request.data.get('order_amount', 0))
        if not (coupon.valid_from <= now <= coupon.valid_until):
            return Response({'valid': False, 'message': 'Coupon expired.'}, status=400)
        if order_amount < float(coupon.min_order_amount):
            return Response({'valid': False, 'message': f'Minimum order ₹{coupon.min_order_amount}.'}, status=400)
        if coupon.usage_limit and coupon.used_count >= coupon.usage_limit:
            return Response({'valid': False, 'message': 'Coupon usage limit reached.'}, status=400)
        if coupon.discount_type == 'percent':
            discount = order_amount * float(coupon.discount_value) / 100
            if coupon.max_discount:
                discount = min(discount, float(coupon.max_discount))
        else:
            discount = float(coupon.discount_value)
        return Response({'valid': True, 'discount': round(discount, 2), 'coupon': CouponSerializer(coupon).data})


class WishlistViewSet(viewsets.ModelViewSet):
    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user).select_related('product')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['post'])
    def toggle(self, request):
        product_id = request.data.get('product_id')
        wishlist, created = Wishlist.objects.get_or_create(
            user=request.user, product_id=product_id
        )
        if not created:
            wishlist.delete()
            return Response({'wishlisted': False})
        return Response({'wishlisted': True, 'item': WishlistSerializer(wishlist).data})
