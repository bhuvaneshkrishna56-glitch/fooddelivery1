from django.contrib import admin
from catalog.models import Product, ProductImage, Coupon, Wishlist

admin.site.register(Product)
admin.site.register(ProductImage)
admin.site.register(Coupon)
admin.site.register(Wishlist)
