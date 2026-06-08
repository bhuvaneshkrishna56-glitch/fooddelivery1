from rest_framework import serializers
from reviews.models import Review, ReviewImage


class ReviewImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReviewImage
        fields = ['id', 'image']


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)
    images = ReviewImageSerializer(many=True, read_only=True)

    class Meta:
        model = Review
        fields = [
            'id', 'user', 'user_name', 'product', 'restaurant', 'order',
            'rating', 'title', 'comment', 'status', 'is_verified_purchase',
            'helpful_count', 'images', 'created_at',
        ]
        read_only_fields = ['id', 'user', 'status', 'helpful_count']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
