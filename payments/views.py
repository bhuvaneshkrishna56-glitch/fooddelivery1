import hashlib
import hmac
import logging
import razorpay
from decimal import Decimal
from django.conf import settings
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from orders.models import Order, TrackingLog
from payments.models import Payment
from orders.serializers import OrderSerializer

logger = logging.getLogger('fooddelivery.payments')


def get_razorpay_client():
    return razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))


class CreatePaymentOrderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        order_id = request.data.get('order_id')
        try:
            order = Order.objects.get(id=order_id, user=request.user)
        except Order.DoesNotExist:
            return Response({'detail': 'Order not found.'}, status=404)
        if hasattr(order, 'payment') and order.payment.status == 'success':
            return Response({'detail': 'Already paid.'}, status=400)
        amount_paise = int(order.grand_total * 100)
        client = get_razorpay_client()
        razorpay_order = client.order.create({
            'amount': amount_paise,
            'currency': 'INR',
            'receipt': order.order_number,
            'notes': {'order_id': str(order.id)},
        })
        payment, _ = Payment.objects.update_or_create(
            order=order,
            defaults={
                'user': request.user,
                'razorpay_order_id': razorpay_order['id'],
                'amount': order.grand_total,
                'status': 'pending',
                'method': request.data.get('method', 'upi'),
            },
        )
        return Response({
            'razorpay_order_id': razorpay_order['id'],
            'amount': amount_paise,
            'currency': 'INR',
            'key_id': settings.RAZORPAY_KEY_ID,
            'order_id': str(order.id),
            'payment_id': str(payment.id),
        })


class VerifyPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        razorpay_order_id = request.data.get('razorpay_order_id')
        razorpay_payment_id = request.data.get('razorpay_payment_id')
        razorpay_signature = request.data.get('razorpay_signature')
        try:
            payment = Payment.objects.select_related('order').get(
                razorpay_order_id=razorpay_order_id, user=request.user
            )
        except Payment.DoesNotExist:
            return Response({'detail': 'Payment not found.'}, status=404)
        generated_signature = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode(),
            f'{razorpay_order_id}|{razorpay_payment_id}'.encode(),
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(generated_signature, razorpay_signature):
            payment.status = 'failed'
            payment.failure_reason = 'Signature verification failed'
            payment.save()
            logger.warning('Payment signature mismatch: %s', razorpay_order_id)
            return Response({'detail': 'Payment verification failed.'}, status=400)
        payment.razorpay_payment_id = razorpay_payment_id
        payment.razorpay_signature = razorpay_signature
        payment.status = 'success'
        payment.save()
        order = payment.order
        order.status = 'confirmed'
        order.save(update_fields=['status'])
        TrackingLog.objects.create(order=order, status='confirmed', message='Payment successful. Order confirmed.')
        logger.info('Payment success: order=%s payment=%s', order.order_number, razorpay_payment_id)
        return Response({
            'message': 'Payment successful.',
            'order': OrderSerializer(order).data,
        })


class RazorpayWebhookView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        webhook_signature = request.META.get('HTTP_X_RAZORPAY_SIGNATURE', '')
        webhook_secret = settings.RAZORPAY_WEBHOOK_SECRET
        if webhook_secret:
            expected = hmac.new(
                webhook_secret.encode(), request.body, hashlib.sha256
            ).hexdigest()
            if not hmac.compare_digest(expected, webhook_signature):
                return Response({'detail': 'Invalid signature.'}, status=400)
        event = request.data.get('event', '')
        payload = request.data.get('payload', {})
        if event == 'payment.captured':
            payment_entity = payload.get('payment', {}).get('entity', {})
            razorpay_order_id = payment_entity.get('order_id')
            try:
                payment = Payment.objects.get(razorpay_order_id=razorpay_order_id)
                payment.status = 'success'
                payment.razorpay_payment_id = payment_entity.get('id', '')
                payment.save()
                payment.order.status = 'confirmed'
                payment.order.save(update_fields=['status'])
            except Payment.DoesNotExist:
                pass
        return Response({'status': 'ok'})
