import random
import string
import logging
from datetime import timedelta
from django.contrib.auth.hashers import check_password, make_password
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken
from accounts.models import OTPVerification, PasswordHistory, User, UserDevice, LoginAttempt

logger = logging.getLogger('fooddelivery.security')


def generate_otp(length=6):
    return ''.join(random.choices(string.digits, k=length))


def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        return x_forwarded_for.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR', '')


def log_login_attempt(username, request, success=False, reason=''):
    LoginAttempt.objects.create(
        username=username,
        ip_address=get_client_ip(request),
        user_agent=request.META.get('HTTP_USER_AGENT', ''),
        success=success,
        failure_reason=reason,
    )


def create_otp(user=None, phone='', email='', otp_type='phone'):
    OTPVerification.objects.filter(
        phone=phone or None,
        email=email or None,
        otp_type=otp_type,
        is_verified=False,
    ).update(is_verified=True)

    otp = OTPVerification.objects.create(
        user=user,
        phone=phone,
        email=email,
        otp_code=generate_otp(),
        otp_type=otp_type,
        expires_at=timezone.now() + timedelta(minutes=10),
    )
    logger.info('OTP created for %s type=%s', phone or email, otp_type)
    return otp


def verify_otp(phone='', email='', otp_code='', otp_type='phone'):
    try:
        otp = OTPVerification.objects.filter(
            phone=phone or '',
            email=email or '',
            otp_type=otp_type,
            is_verified=False,
        ).latest('created_at')
    except OTPVerification.DoesNotExist:
        return None, 'Invalid OTP'

    otp.attempts += 1
    otp.save(update_fields=['attempts'])

    if otp.is_expired():
        return None, 'OTP has expired'
    if otp.attempts > 5:
        return None, 'Maximum attempts exceeded'
    if otp.otp_code != otp_code:
        return None, 'Invalid OTP code'

    otp.is_verified = True
    otp.save(update_fields=['is_verified'])
    return otp, None


def check_password_history(user, new_password):
    history = PasswordHistory.objects.filter(user=user).order_by('-created_at')[:5]
    for entry in history:
        if check_password(new_password, entry.password_hash):
            return False, 'Cannot reuse any of your last 5 passwords'
    return True, None


def save_password_history(user):
    PasswordHistory.objects.create(user=user, password_hash=user.password)


def handle_failed_login(user):
    user.failed_login_attempts += 1
    if user.failed_login_attempts >= 5:
        user.is_locked = True
        user.locked_until = timezone.now() + timedelta(minutes=30)
        logger.warning('Account locked: %s', user.username)
    user.save(update_fields=['failed_login_attempts', 'is_locked', 'locked_until'])


def reset_failed_login(user):
    user.failed_login_attempts = 0
    user.is_locked = False
    user.locked_until = None
    user.save(update_fields=['failed_login_attempts', 'is_locked', 'locked_until'])


def get_tokens_for_user(user, device_id='', request=None):
    refresh = RefreshToken.for_user(user)
    if device_id:
        UserDevice.objects.update_or_create(
            user=user,
            device_id=device_id,
            defaults={
                'device_name': request.META.get('HTTP_USER_AGENT', '')[:255] if request else '',
                'user_agent': request.META.get('HTTP_USER_AGENT', '') if request else '',
                'ip_address': get_client_ip(request) if request else None,
                'refresh_token_jti': str(refresh['jti']),
                'is_active': True,
            },
        )
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }
