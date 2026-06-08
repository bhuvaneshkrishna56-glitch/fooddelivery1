from django.urls import path, include
from rest_framework.routers import DefaultRouter
from delivery import views

router = DefaultRouter()
router.register('partner', views.DeliveryPartnerViewSet, basename='delivery-partner')
router.register('assignments', views.DeliveryAssignmentViewSet, basename='delivery-assignment')

urlpatterns = [
    path('', include(router.urls)),
]
