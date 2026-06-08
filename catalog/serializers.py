from rest_framework import serializers
from catalog.models import Coupon, Product, ProductImage, Wishlist


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'sort_order']


class ProductListSerializer(serializers.ModelSerializer):
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True)
    effective_price = serializers.DecimalField(max_digits=8, decimal_places=2, read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description', 'price', 'discounted_price',
            'effective_price', 'image', 'food_type', 'rating', 'total_reviews',
            'restaurant_name', 'restaurant', 'is_bestseller', 'is_featured',
            'preparation_time',
        ]


class ProductDetailSerializer(ProductListSerializer):
    images = ProductImageSerializer(many=True, read_only=True)

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + [
            'ingredients', 'calories', 'protein', 'carbs', 'fat',
            'total_orders', 'images', 'category',
        ]


class ProductCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = [
            'restaurant', 'category', 'name', 'slug', 'description', 'price',
            'discounted_price', 'image', 'food_type', 'ingredients', 'calories',
            'protein', 'carbs', 'fat', 'is_available', 'stock_quantity',
            'preparation_time',
        ]

    def validate(self, attrs):
        user = self.context['request'].user
        restaurant = attrs.get('restaurant')
        if user.role == 'restaurant':
            owned = user.restaurants.first()
            if not owned:
                raise serializers.ValidationError({'restaurant': 'No restaurant linked to your account.'})
            if restaurant and restaurant.owner_id != user.id:
                raise serializers.ValidationError({'restaurant': 'You can only add products to your own restaurant.'})
            attrs['restaurant'] = restaurant or owned
        return attrs

    def create(self, validated_data):
        return super().create(validated_data)


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = [
            'id', 'code', 'description', 'discount_type', 'discount_value',
            'min_order_amount', 'max_discount', 'valid_from', 'valid_until',
        ]


class WishlistSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    product_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = Wishlist
        fields = ['id', 'product', 'product_id', 'created_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['product_id'] = validated_data.pop('product_id')
        from catalog.models import Product
        validated_data['product'] = Product.objects.get(id=validated_data.pop('product_id'))
        return super().create(validated_data)
