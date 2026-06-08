# FoodDelivery - Enterprise Food Delivery Platform

A production-ready, enterprise-grade food delivery application similar to Swiggy/Zomato/Uber Eats.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Redux Toolkit, React Router, Axios, Framer Motion, Three.js, GSAP, Tailwind CSS |
| Backend | Django 6, Django REST Framework, SimpleJWT |
| Database | PostgreSQL (SQLite for local dev) |
| Payment | Razorpay |
| Deployment | Docker, Nginx, Gunicorn |
| Cache/WS | Redis, Django Channels |

## Quick Start

### Backend (Local)

```bash
# Activate virtual environment
.\myvenv\Scripts\activate   # Windows
source myvenv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Copy environment file
copy .env.example .env

# Run migrations & seed data
python manage.py migrate
python manage.py seed_data

# Start server
python manage.py runserver
```

### Frontend (Local)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 (frontend) and http://localhost:8000/api/health/ (backend)

### Docker (Production)

```bash
docker-compose up --build
```

Open http://localhost

## Demo Accounts

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | Admin@123 |
| Customer | customer | Customer@123 |
| Restaurant | restaurant | Restaurant@123 |
| Delivery | delivery | Delivery@123 |

---

## 1. System Architecture

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│   React     │────▶│   Nginx     │────▶│   Gunicorn   │
│  Frontend   │     │  Reverse    │     │   Django     │
│  (Vite)     │     │   Proxy     │     │   REST API   │
└─────────────┘     └─────────────┘     └──────┬───────┘
                                                  │
                    ┌─────────────┬───────────────┼───────────────┐
                    ▼             ▼               ▼               ▼
              ┌──────────┐ ┌──────────┐  ┌────────────┐  ┌──────────┐
              │PostgreSQL│ │  Redis   │  │  Razorpay  │  │  SMTP    │
              │ Database │ │ Cache/WS │  │  Payments  │  │  Email   │
              └──────────┘ └──────────┘  └────────────┘  └──────────┘
```

## 2. Database Architecture

Core tables: `users`, `user_devices`, `otp_verifications`, `password_history`, `login_attempts`, `categories`, `restaurants`, `offers`, `products`, `product_images`, `coupons`, `wishlists`, `addresses`, `carts`, `cart_items`, `orders`, `order_items`, `tracking_logs`, `payments`, `reviews`, `review_images`, `notifications`, `delivery_partners`, `delivery_assignments`

## 3. API Architecture

| Module | Base URL | Description |
|--------|----------|-------------|
| Auth | `/api/auth/` | Register, login, logout, OTP, password reset |
| Restaurants | `/api/restaurants/` | CRUD, featured, nearby, top-rated |
| Products | `/api/products/` | CRUD, trending, bestsellers, search |
| Cart | `/api/cart/` | Add, update, remove, coupons |
| Orders | `/api/orders/` | Place, track, cancel, reorder |
| Payments | `/api/payments/` | Razorpay create, verify, webhook |
| Reviews | `/api/reviews/` | Create, list, moderate |
| Notifications | `/api/notifications/` | In-app notifications |
| Delivery | `/api/delivery/` | Partner management, assignments |
| Admin | `/api/admin/` | Dashboard analytics, sales charts |

## 4. UI/UX Design System

- **Theme**: Premium Glassmorphism with frosted glass cards
- **Colors**: Orange primary (#f97316), purple gradients, dark backgrounds
- **Typography**: Inter (body), Poppins (display)
- **Components**: Glass cards, gradient buttons, animated food cards
- **Animations**: Framer Motion page transitions, Three.js 3D hero, GSAP-ready

## 5. Authentication System

- JWT access (30 min) + refresh (7 days) with rotation & blacklisting
- Device tracking & multi-device login control
- OTP verification (phone/email/password reset)
- Account lockout after 5 failed attempts (30 min)
- Password history (last 5 passwords)
- Strong password policy validation
- django-axes brute force protection

## 6. Payment Integration Flow

1. Customer places order → Order created (pending)
2. Frontend calls `/api/payments/create/` → Razorpay order created
3. Razorpay checkout modal opens (UPI/Card/NetBanking/Wallet)
4. Payment success → `/api/payments/verify/` with HMAC signature check
5. Webhook backup at `/api/payments/webhook/`
6. Order status updated to confirmed

## 7. Security Architecture

- Input sanitization (bleach)
- CSRF protection, JWT authentication
- Rate limiting (100/hr anon, 1000/hr user)
- Security headers (CSP, HSTS, X-Frame-Options, X-XSS-Protection)
- Role-based access control on all protected routes
- SQL injection prevention (Django ORM)
- Payment signature verification (HMAC-SHA256)

## 8-10. Dashboard Designs

- **Admin**: User/order/revenue stats, sales charts
- **Restaurant**: Menu management, order queue, inventory
- **Delivery**: Order acceptance, route tracking, earnings

## 11. Deployment Architecture

```
Docker Compose:
  ├── db (PostgreSQL 16)
  ├── redis (Redis 7)
  ├── backend (Gunicorn + Django)
  └── frontend (Nginx serving React build)
```

## 12. Testing Strategy

- **Unit**: Django model/serializer tests per app
- **Integration**: API endpoint tests with DRF test client
- **Security**: OWASP ZAP scanning, dependency audits
- **Load**: Locust/k6 for API load testing
- **E2E**: Playwright/Cypress for frontend flows

## 13. Production Security Checklist

- [ ] Change SECRET_KEY and all credentials
- [ ] Set DEBUG=False
- [ ] Configure HTTPS with valid SSL certificate
- [ ] Set up Razorpay live keys
- [ ] Configure SMTP for email notifications
- [ ] Enable database backups (daily)
- [ ] Set up Sentry for error tracking
- [ ] Configure CDN for static/media files
- [ ] Review CORS allowed origins
- [ ] Enable CAPTCHA on auth endpoints

## 14. Scalability Plan

- Horizontal scaling: Multiple Gunicorn workers behind Nginx load balancer
- Database: Read replicas for search/list queries
- Caching: Redis for session, API response caching
- CDN: CloudFront/Cloudflare for static assets and images
- Async: Celery for email/SMS/push notifications
- Microservices: Split payments, notifications into separate services at scale

## 15. Performance Optimization

- Frontend: Code splitting, lazy loading, manual chunks (vendor/redux/three)
- Backend: Database indexes on frequently queried fields
- Query optimization: select_related/prefetch_related
- Static files: WhiteNoise with compression
- API pagination (20 items per page)
- Debounced search (300ms)

## Project Structure

```
fooddelivery/
├── accounts/          # Auth, OTP, devices
├── restaurants/       # Restaurants, categories, offers
├── catalog/           # Products, coupons, wishlist
├── orders/            # Cart, orders, addresses, tracking
├── payments/          # Razorpay integration
├── reviews/           # Review system
├── notifications/     # Notification system
├── delivery/          # Delivery partner module
├── core/              # Middleware, permissions, validators
├── project/           # Django settings, URLs
├── frontend/          # React application
├── nginx/             # Nginx configuration
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
└── requirements.txt
```

## License

MIT
#   f o o d d e l i v e r y 1  
 