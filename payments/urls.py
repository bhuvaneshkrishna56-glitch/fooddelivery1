from django.urls import path
from payments import views

urlpatterns = [
    path('create/', views.CreatePaymentOrderView.as_view(), name='payment_create'),
    path('verify/', views.VerifyPaymentView.as_view(), name='payment_verify'),
    path('webhook/', views.RazorpayWebhookView.as_view(), name='payment_webhook'),
]
