from django.db.models import Count, Sum
from django.db.models.functions import TruncDate, TruncMonth
from django.utils import timezone
from datetime import timedelta
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.models import User
from orders.models import Order
from payments.models import Payment
from restaurants.models import Restaurant
from catalog.models import Product
from core.permissions import IsAdmin


class AdminDashboardView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        today = timezone.now().date()
        month_start = today.replace(day=1)
        return Response({
            'users': {
                'total': User.objects.count(),
                'customers': User.objects.filter(role='customer').count(),
                'restaurants': User.objects.filter(role='restaurant').count(),
                'delivery': User.objects.filter(role='delivery').count(),
            },
            'orders': {
                'total': Order.objects.count(),
                'today': Order.objects.filter(created_at__date=today).count(),
                'pending': Order.objects.filter(status='pending').count(),
                'delivered': Order.objects.filter(status='delivered').count(),
            },
            'revenue': {
                'total': Payment.objects.filter(status='success').aggregate(
                    total=Sum('amount')
                )['total'] or 0,
                'today': Payment.objects.filter(
                    status='success', created_at__date=today
                ).aggregate(total=Sum('amount'))['total'] or 0,
                'month': Payment.objects.filter(
                    status='success', created_at__date__gte=month_start
                ).aggregate(total=Sum('amount'))['total'] or 0,
            },
            'restaurants': Restaurant.objects.filter(is_active=True).count(),
            'products': Product.objects.filter(is_available=True).count(),
        })


class AdminSalesChartView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        period = request.query_params.get('period', 'daily')
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now() - timedelta(days=days)
        qs = Payment.objects.filter(status='success', created_at__gte=start_date)
        if period == 'monthly':
            data = qs.annotate(period=TruncMonth('created_at')).values('period').annotate(
                revenue=Sum('amount'), orders=Count('id')
            ).order_by('period')
        else:
            data = qs.annotate(period=TruncDate('created_at')).values('period').annotate(
                revenue=Sum('amount'), orders=Count('id')
            ).order_by('period')
        return Response(list(data))
