import logging
from rest_framework.permissions import BasePermission


class IsCustomer(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ('customer', 'admin')


class IsRestaurantPartner(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ('restaurant', 'admin')


class IsDeliveryPartner(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ('delivery', 'admin')


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.role == 'admin' or request.user.is_superuser
        )


class IsOwnerOrAdmin(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin' or request.user.is_superuser:
            return True
        if hasattr(obj, 'user'):
            return obj.user == request.user
        return obj == request.user
