from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from delivery.models import DeliveryAssignment, DeliveryPartner
from delivery.serializers import DeliveryAssignmentSerializer, DeliveryPartnerSerializer
from orders.models import Order, TrackingLog
from core.permissions import IsDeliveryPartner


class DeliveryPartnerViewSet(viewsets.ModelViewSet):
    serializer_class = DeliveryPartnerSerializer
    permission_classes = [IsAuthenticated, IsDeliveryPartner]

    def get_queryset(self):
        return DeliveryPartner.objects.filter(user=self.request.user)

    @action(detail=False, methods=['post'])
    def update_location(self, request):
        partner, _ = DeliveryPartner.objects.get_or_create(user=request.user)
        partner.current_latitude = request.data.get('latitude')
        partner.current_longitude = request.data.get('longitude')
        partner.save(update_fields=['current_latitude', 'current_longitude'])
        return Response(DeliveryPartnerSerializer(partner).data)

    @action(detail=False, methods=['post'])
    def toggle_status(self, request):
        partner, _ = DeliveryPartner.objects.get_or_create(user=request.user)
        new_status = request.data.get('status', 'available')
        partner.status = new_status
        partner.save(update_fields=['status'])
        return Response(DeliveryPartnerSerializer(partner).data)

    @action(detail=False, methods=['get'])
    def earnings(self, request):
        partner, _ = DeliveryPartner.objects.get_or_create(user=request.user)
        assignments = DeliveryAssignment.objects.filter(partner=partner, status='delivered')
        return Response({
            'total_earnings': partner.total_earnings,
            'total_deliveries': partner.total_deliveries,
            'recent': DeliveryAssignmentSerializer(assignments[:10], many=True).data,
        })


class DeliveryAssignmentViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = DeliveryAssignmentSerializer
    permission_classes = [IsAuthenticated, IsDeliveryPartner]

    def get_queryset(self):
        return DeliveryAssignment.objects.filter(
            partner__user=self.request.user
        ).select_related('order', 'partner')

    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        assignment = self.get_object()
        assignment.status = 'accepted'
        assignment.accepted_at = timezone.now()
        assignment.save()
        assignment.order.status = 'out_for_delivery'
        assignment.order.save(update_fields=['status'])
        TrackingLog.objects.create(
            order=assignment.order, status='out_for_delivery',
            message='Delivery partner accepted the order.',
        )
        return Response(DeliveryAssignmentSerializer(assignment).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        assignment = self.get_object()
        assignment.status = 'rejected'
        assignment.save()
        return Response({'message': 'Order rejected.'})

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        assignment = self.get_object()
        assignment.status = 'delivered'
        assignment.delivered_at = timezone.now()
        assignment.save()
        order = assignment.order
        order.status = 'delivered'
        order.delivered_at = timezone.now()
        order.save()
        partner = assignment.partner
        partner.total_deliveries += 1
        partner.total_earnings += assignment.earnings
        partner.save()
        TrackingLog.objects.create(
            order=order, status='delivered',
            message='Order delivered successfully.',
            latitude=request.data.get('latitude'),
            longitude=request.data.get('longitude'),
        )
        return Response(DeliveryAssignmentSerializer(assignment).data)
