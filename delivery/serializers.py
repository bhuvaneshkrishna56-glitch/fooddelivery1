from rest_framework import serializers
from delivery.models import DeliveryAssignment, DeliveryPartner


class DeliveryPartnerSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = DeliveryPartner
        fields = [
            'id', 'username', 'vehicle_type', 'status', 'current_latitude',
            'current_longitude', 'total_deliveries', 'total_earnings', 'rating',
        ]


class DeliveryAssignmentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    partner = DeliveryPartnerSerializer(read_only=True)

    class Meta:
        model = DeliveryAssignment
        fields = [
            'id', 'order', 'order_number', 'partner', 'status',
            'pickup_latitude', 'pickup_longitude', 'delivery_latitude',
            'delivery_longitude', 'estimated_time', 'earnings',
            'accepted_at', 'picked_up_at', 'delivered_at', 'created_at',
        ]
