from django.contrib import admin
from orders.models import Address, Cart, CartItem, Order, OrderItem, TrackingLog

admin.site.register(Address)
admin.site.register(Cart)
admin.site.register(CartItem)
admin.site.register(Order)
admin.site.register(OrderItem)
admin.site.register(TrackingLog)
