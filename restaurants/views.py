from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from restaurants.models import Category, Offer, Restaurant
from restaurants.serializers import (
    CategorySerializer,
    OfferSerializer,
    RestaurantCreateSerializer,
    RestaurantDetailSerializer,
    RestaurantListSerializer,
)
from core.permissions import IsRestaurantPartner, IsAdmin


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'


class RestaurantViewSet(viewsets.ModelViewSet):
    queryset = Restaurant.objects.filter(is_active=True).prefetch_related('cuisines')
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['city', 'is_veg', 'is_featured']
    search_fields = ['name', 'description', 'city']
    ordering_fields = ['rating', 'delivery_time_min', 'created_at']
    lookup_field = 'slug'

    def get_queryset(self):
        qs = Restaurant.objects.filter(is_active=True).prefetch_related('cuisines')
        if self.request.query_params.get('mine') == 'true' and self.request.user.is_authenticated:
            return qs.filter(owner=self.request.user)
        return qs

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return RestaurantDetailSerializer
        if self.action in ('create', 'update', 'partial_update'):
            return RestaurantCreateSerializer
        return RestaurantListSerializer

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsRestaurantPartner()]
        return super().get_permissions()

    @action(detail=False, methods=['get'])
    def nearby(self, request):
        city = request.query_params.get('city', '')
        qs = self.queryset.filter(city__icontains=city) if city else self.queryset[:10]
        serializer = RestaurantListSerializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def featured(self, request):
        qs = self.queryset.filter(is_featured=True)[:10]
        return Response(RestaurantListSerializer(qs, many=True).data)

    @action(detail=False, methods=['get'])
    def top_rated(self, request):
        qs = self.queryset.order_by('-rating')[:10]
        return Response(RestaurantListSerializer(qs, many=True).data)


class OfferViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Offer.objects.filter(is_active=True)
    serializer_class = OfferSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        from django.utils import timezone
        now = timezone.now()
        return self.queryset.filter(valid_from__lte=now, valid_until__gte=now)
