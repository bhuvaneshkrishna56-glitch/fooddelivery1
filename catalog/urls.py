from django.urls import path, include
from rest_framework.routers import DefaultRouter
from catalog import views

router = DefaultRouter()
router.register('products', views.ProductViewSet)
router.register('coupons', views.CouponViewSet)
router.register('wishlist', views.WishlistViewSet, basename='wishlist')

urlpatterns = [
    path('', include(router.urls)),
]
