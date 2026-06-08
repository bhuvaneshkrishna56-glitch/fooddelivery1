from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from accounts.models import User
from restaurants.models import Category, Restaurant, Offer
from catalog.models import Product, Coupon


class Command(BaseCommand):
    help = 'Seed demo data for FoodDelivery platform'

    def handle(self, *args, **options):
        self.stdout.write('Seeding data...')

        admin, _ = User.objects.get_or_create(
            username='admin',
            defaults={'email': 'admin@fooddelivery.com', 'role': 'admin', 'is_staff': True, 'is_superuser': True},
        )
        admin.set_password('Admin@123')
        admin.save()

        customer, _ = User.objects.get_or_create(
            username='customer',
            defaults={'email': 'customer@test.com', 'phone': '9876543210', 'role': 'customer', 'phone_verified': True},
        )
        customer.set_password('Customer@123')
        customer.save()

        partner, _ = User.objects.get_or_create(
            username='restaurant',
            defaults={'email': 'restaurant@test.com', 'phone': '9876543211', 'role': 'restaurant'},
        )
        partner.set_password('Restaurant@123')
        partner.save()

        delivery, _ = User.objects.get_or_create(
            username='delivery',
            defaults={'email': 'delivery@test.com', 'phone': '9876543212', 'role': 'delivery'},
        )
        delivery.set_password('Delivery@123')
        delivery.save()

        categories_data = [
            ('Pizza', 'pizza', '🍕'), ('Burger', 'burger', '🍔'), ('Biryani', 'biryani', '🍛'),
            ('Chinese', 'chinese', '🥡'), ('Desserts', 'desserts', '🍰'), ('South Indian', 'south-indian', '🥘'),
        ]
        categories = {}
        for name, slug, icon in categories_data:
            cat, _ = Category.objects.get_or_create(slug=slug, defaults={'name': name, 'icon': icon})
            categories[slug] = cat

        restaurants_data = [
            ('Spice Garden', 'spice-garden', 'Mumbai', 4.5, True),
            ('Pizza Palace', 'pizza-palace', 'Mumbai', 4.3, True),
            ('Burger Hub', 'burger-hub', 'Delhi', 4.1, False),
            ('Royal Biryani', 'royal-biryani', 'Hyderabad', 4.7, True),
        ]
        for name, slug, city, rating, featured in restaurants_data:
            rest, _ = Restaurant.objects.get_or_create(
                slug=slug,
                defaults={
                    'owner': partner, 'name': name, 'address': f'123 Main St, {city}',
                    'city': city, 'phone': '9876543210', 'rating': rating,
                    'is_featured': featured, 'delivery_fee': 40, 'min_order_amount': 149,
                },
            )
            rest.cuisines.set(list(categories.values())[:3])

            products = [
                (f'{name} Special', f'{slug}-special', 299, 'veg'),
                (f'{name} Combo', f'{slug}-combo', 449, 'non_veg'),
                (f'{name} Deluxe', f'{slug}-deluxe', 599, 'veg'),
            ]
            for pname, pslug, price, ftype in products:
                Product.objects.get_or_create(
                    restaurant=rest, slug=pslug,
                    defaults={
                        'name': pname, 'price': price, 'food_type': ftype,
                        'description': f'Delicious {pname} from {name}',
                        'category': list(categories.values())[0],
                        'is_bestseller': price < 400, 'is_featured': price >= 400,
                        'rating': 4.2, 'total_orders': 150,
                    },
                )

        now = timezone.now()
        Offer.objects.get_or_create(
            title='50% OFF First Order',
            defaults={
                'description': 'Get 50% off on your first order',
                'discount_percent': 50, 'min_order_amount': 199,
                'valid_from': now, 'valid_until': now + timedelta(days=30),
            },
        )

        Coupon.objects.get_or_create(
            code='WELCOME50',
            defaults={
                'description': 'Welcome discount', 'discount_type': 'percent',
                'discount_value': 50, 'min_order_amount': 199, 'max_discount': 200,
                'valid_from': now, 'valid_until': now + timedelta(days=90),
            },
        )

        self.stdout.write(self.style.SUCCESS('Seed data created successfully!'))
        self.stdout.write('Demo accounts: admin/Admin@123, customer/Customer@123, restaurant/Restaurant@123, delivery/Delivery@123')
