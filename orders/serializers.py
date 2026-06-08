import uuid
from decimal import Decimal
from rest_framework import serializers
from orders.models import Address, Cart, CartItem, Order, OrderItem, TrackingLog
from catalog.serializers import ProductListSerializer


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            'id', 'label', 'full_name', 'phone', 'address_line1', 'address_line2',
            'city', 'state', 'pincode', 'latitude', 'longitude', 'is_default',
        ]
        read_only_fields = ['id']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        if validated_data.get('is_default'):
            Address.objects.filter(user=validated_data['user'], is_default=True).update(is_default=False)
        return super().create(validated_data)


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    product_id = serializers.UUIDField(write_only=True)
    line_total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ['id', 'product', 'product_id', 'quantity', 'saved_for_later', 'line_total']


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    item_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Cart
        fields = ['id', 'items', 'subtotal', 'item_count', 'restaurant', 'coupon']


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'product_name', 'product_price', 'quantity', 'line_total']


class TrackingLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = TrackingLog
        fields = ['id', 'status', 'message', 'latitude', 'longitude', 'created_at']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    tracking_logs = TrackingLogSerializer(many=True, read_only=True)
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'restaurant', 'restaurant_name', 'address',
            'delivery_slot', 'status', 'subtotal', 'tax_amount', 'delivery_fee',
            'platform_fee', 'discount_amount', 'grand_total', 'coupon_code',
            'notes', 'estimated_delivery', 'delivered_at', 'items', 'tracking_logs',
            'created_at',
        ]
        read_only_fields = [
            'id', 'order_number', 'subtotal', 'tax_amount', 'delivery_fee',
            'platform_fee', 'discount_amount', 'grand_total', 'status',
        ]


class PlaceOrderSerializer(serializers.Serializer):
    address_id = serializers.UUIDField()
    delivery_slot = serializers.CharField(max_length=50, required=False, allow_blank=True)
    coupon_code = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)
    payment_method = serializers.ChoiceField(
        choices=['upi', 'card', 'netbanking', 'wallet', 'cod'], default='upi'
    )

    def validate(self, attrs):
        user = self.context['request'].user
        try:
            cart = Cart.objects.prefetch_related('items__product').get(user=user)
        except Cart.DoesNotExist:
            raise serializers.ValidationError({'detail': 'Cart is empty.'})
        if not cart.items.filter(saved_for_later=False).exists():
            raise serializers.ValidationError({'detail': 'Cart is empty.'})
        try:
            address = Address.objects.get(id=attrs['address_id'], user=user)
        except Address.DoesNotExist:
            raise serializers.ValidationError({'address_id': 'Invalid address.'})
        attrs['cart'] = cart
        attrs['address'] = address
        return attrs
