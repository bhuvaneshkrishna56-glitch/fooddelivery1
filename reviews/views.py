from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from reviews.models import Review
from reviews.serializers import ReviewSerializer
from core.permissions import IsAdmin


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filterset_fields = ['product', 'restaurant', 'rating']

    def get_queryset(self):
        qs = Review.objects.select_related('user', 'product', 'restaurant')
        if self.request.user.is_authenticated and (
            self.request.user.role == 'admin' or self.request.user.is_superuser
        ):
            return qs
        return qs.filter(status='approved')

    def get_permissions(self):
        if self.action in ('moderate', 'destroy') and self.request.user.is_authenticated:
            if self.request.user.role == 'admin' or self.request.user.is_superuser:
                return [IsAdmin()]
        return super().get_permissions()

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def moderate(self, request, pk=None):
        review = self.get_object()
        action_type = request.data.get('action', 'approve')
        review.status = 'approved' if action_type == 'approve' else 'rejected'
        review.save(update_fields=['status'])
        return Response(ReviewSerializer(review).data)
