from django.urls import path, include
from rest_framework.routers import DefaultRouter
from restaurants import views

router = DefaultRouter()
router.register('categories', views.CategoryViewSet)
router.register('restaurants', views.RestaurantViewSet)
router.register('offers', views.OfferViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
