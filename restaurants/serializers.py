from rest_framework import serializers
from restaurants.models import Category, Offer, Restaurant


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'image', 'icon', 'sort_order']


class RestaurantListSerializer(serializers.ModelSerializer):
    cuisines = CategorySerializer(many=True, read_only=True)

    class Meta:
        model = Restaurant
        fields = [
            'id', 'name', 'slug', 'description', 'logo', 'cover_image',
            'city', 'rating', 'total_reviews', 'delivery_time_min',
            'delivery_time_max', 'delivery_fee', 'min_order_amount',
            'is_veg', 'is_featured', 'cuisines',
        ]


class RestaurantDetailSerializer(RestaurantListSerializer):
    class Meta(RestaurantListSerializer.Meta):
        fields = RestaurantListSerializer.Meta.fields + [
            'address', 'latitude', 'longitude', 'phone', 'email',
            'opening_time', 'closing_time',
        ]


class OfferSerializer(serializers.ModelSerializer):
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True)

    class Meta:
        model = Offer
        fields = [
            'id', 'title', 'description', 'discount_percent', 'discount_amount',
            'min_order_amount', 'image', 'code', 'restaurant_name',
            'valid_from', 'valid_until',
        ]


class RestaurantCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields = [
            'name', 'slug', 'description', 'logo', 'cover_image', 'address',
            'city', 'latitude', 'longitude', 'phone', 'email',
            'delivery_time_min', 'delivery_time_max', 'delivery_fee',
            'min_order_amount', 'is_veg', 'opening_time', 'closing_time',
        ]

    def create(self, validated_data):
        validated_data['owner'] = self.context['request'].user
        return super().create(validated_data)
