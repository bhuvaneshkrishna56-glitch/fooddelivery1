from django.contrib import admin
from delivery.models import DeliveryPartner, DeliveryAssignment

admin.site.register(DeliveryPartner)
admin.site.register(DeliveryAssignment)
