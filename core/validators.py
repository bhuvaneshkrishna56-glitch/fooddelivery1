import re
import bleach
from django.core.exceptions import ValidationError
from django.contrib.auth.password_validation import validate_password


PHONE_REGEX = re.compile(r'^\+?[1-9]\d{9,14}$')
PINCODE_REGEX = re.compile(r'^\d{6}$')


def sanitize_text(value, max_length=None):
    if not value:
        return value
    cleaned = bleach.clean(str(value), tags=[], strip=True)
    if max_length:
        cleaned = cleaned[:max_length]
    return cleaned.strip()


def normalize_phone(value):
    """Normalize phone input: strip spaces/dashes, handle Indian formats."""
    if not value:
        return value
    cleaned = re.sub(r'[\s\-\(\)]', '', str(value).strip())
    if cleaned.startswith('+91'):
        cleaned = cleaned[3:]
    elif cleaned.startswith('91') and len(cleaned) == 12:
        cleaned = cleaned[2:]
    if cleaned.startswith('0') and len(cleaned) == 11:
        cleaned = cleaned[1:]
    return cleaned


def validate_phone(value):
    normalized = normalize_phone(value)
    if not normalized:
        return normalized
    if not PHONE_REGEX.match(normalized):
        raise ValidationError('Enter a valid 10-digit mobile number (e.g. 9876543210).')
    return normalized


def validate_pincode(value):
    if not PINCODE_REGEX.match(value):
        raise ValidationError('Enter a valid 6-digit pincode.')
    return value


def validate_strong_password(password, user=None):
    try:
        validate_password(password, user)
    except ValidationError as e:
        raise ValidationError(list(e.messages))
    if len(password) < 8:
        raise ValidationError('Password must be at least 8 characters.')
    if not re.search(r'[A-Z]', password):
        raise ValidationError('Password must contain at least one uppercase letter.')
    if not re.search(r'[a-z]', password):
        raise ValidationError('Password must contain at least one lowercase letter.')
    if not re.search(r'\d', password):
        raise ValidationError('Password must contain at least one digit.')
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        raise ValidationError('Password must contain at least one special character (!@#$%^&*).')
    return password
