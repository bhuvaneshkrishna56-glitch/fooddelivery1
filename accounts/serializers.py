from rest_framework import serializers
from django.contrib.auth import authenticate
from django.core.exceptions import ValidationError as DjangoValidationError
from accounts.models import User, UserDevice
from accounts.services import (
    check_password_history,
    create_otp,
    get_tokens_for_user,
    handle_failed_login,
    log_login_attempt,
    reset_failed_login,
    save_password_history,
    verify_otp,
)
from core.validators import sanitize_text, validate_phone, validate_strong_password


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'phone', 'role', 'avatar', 'email_verified', 'phone_verified',
            'date_joined',
        ]
        read_only_fields = ['id', 'role', 'email_verified', 'phone_verified', 'date_joined']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)
    device_id = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            'username', 'email', 'password', 'confirm_password',
            'first_name', 'last_name', 'phone', 'device_id',
        ]
        extra_kwargs = {
            'phone': {'error_messages': {'unique': 'This mobile number is already registered.'}},
            'email': {'error_messages': {'unique': 'This email is already registered.'}},
            'username': {'error_messages': {'unique': 'This username is already taken.'}},
        }

    def validate_username(self, value):
        value = sanitize_text(value, 150)
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError('This username is already taken.')
        return value

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('This email is already registered.')
        return value

    def validate_first_name(self, value):
        return sanitize_text(value, 150)

    def validate_last_name(self, value):
        return sanitize_text(value, 150)

    def validate_phone(self, value):
        if value:
            value = validate_phone(value)
            if User.objects.filter(phone=value).exists():
                raise serializers.ValidationError('This mobile number is already registered.')
        return value or None

    def validate(self, attrs):
        if attrs['password'] != attrs.pop('confirm_password'):
            raise serializers.ValidationError({'confirm_password': ['Passwords do not match.']})
        try:
            validate_strong_password(attrs['password'])
        except DjangoValidationError as e:
            raise serializers.ValidationError({'password': list(e.messages)})
        return attrs

    def create(self, validated_data):
        device_id = validated_data.pop('device_id', '')
        password = validated_data.pop('password')
        user = User.objects.create_user(**validated_data, role=User.Role.CUSTOMER)
        user.set_password(password)
        user.save()
        save_password_history(user)
        if user.phone:
            create_otp(user=user, phone=user.phone, otp_type='phone')
        if user.email:
            create_otp(user=user, email=user.email, otp_type='email')
        request = self.context.get('request')
        tokens = get_tokens_for_user(user, device_id, request)
        return {'user': user, 'tokens': tokens}


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)
    device_id = serializers.CharField(required=False, allow_blank=True)
    remember_me = serializers.BooleanField(default=False)

    def validate(self, attrs):
        request = self.context.get('request')
        identifier = attrs['username']
        password = attrs['password']

        user = User.objects.filter(username__iexact=identifier).first()
        if not user:
            user = User.objects.filter(email__iexact=identifier).first()
        if not user:
            log_login_attempt(identifier, request, success=False, reason='User not found')
            raise serializers.ValidationError({'detail': 'Invalid credentials. Check username/email and password.'})

        attrs['username'] = user.username

        if user.is_account_locked():
            log_login_attempt(identifier, request, success=False, reason='Account locked')
            raise serializers.ValidationError({'detail': 'Account is temporarily locked. Try again later.'})

        user = authenticate(request=request, username=user.username, password=password)
        if not user:
            try:
                failed_user = User.objects.get(username=attrs['username'])
                handle_failed_login(failed_user)
            except User.DoesNotExist:
                pass
            log_login_attempt(identifier, request, success=False, reason='Invalid password')
            raise serializers.ValidationError({'detail': 'Invalid credentials. Check username/email and password.'})

        reset_failed_login(user)
        user.last_login_ip = request.META.get('REMOTE_ADDR') if request else None
        user.save(update_fields=['last_login_ip'])
        log_login_attempt(attrs['username'], request, success=True)

        tokens = get_tokens_for_user(user, attrs.get('device_id', ''), request)
        return {'user': user, 'tokens': tokens}


class OTPVerifySerializer(serializers.Serializer):
    phone = serializers.CharField(required=False)
    email = serializers.EmailField(required=False)
    otp_code = serializers.CharField(max_length=6)
    otp_type = serializers.ChoiceField(
        choices=['phone', 'email', 'password_reset', 'login'],
        default='phone',
    )

    def validate(self, attrs):
        otp, error = verify_otp(
            phone=attrs.get('phone', ''),
            email=attrs.get('email', ''),
            otp_code=attrs['otp_code'],
            otp_type=attrs['otp_type'],
        )
        if error:
            raise serializers.ValidationError({'otp_code': error})
        attrs['otp_record'] = otp
        return attrs


class ForgotPasswordSerializer(serializers.Serializer):
    phone = serializers.CharField()

    def validate_phone(self, value):
        validate_phone(value)
        return value

    def validate(self, attrs):
        try:
            user = User.objects.get(phone=attrs['phone'])
        except User.DoesNotExist:
            raise serializers.ValidationError({'phone': 'No account found with this number.'})
        attrs['user'] = user
        return attrs


class ResetPasswordSerializer(serializers.Serializer):
    phone = serializers.CharField()
    otp_code = serializers.CharField(max_length=6)
    new_password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        try:
            user = User.objects.get(phone=attrs['phone'])
        except User.DoesNotExist:
            raise serializers.ValidationError({'phone': 'Invalid request.'})
        validate_strong_password(attrs['new_password'], user)
        ok, msg = check_password_history(user, attrs['new_password'])
        if not ok:
            raise serializers.ValidationError({'new_password': msg})
        otp, error = verify_otp(
            phone=attrs['phone'], otp_code=attrs['otp_code'], otp_type='password_reset'
        )
        if error:
            raise serializers.ValidationError({'otp_code': error})
        attrs['user'] = user
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = self.context['request'].user
        if not user.check_password(attrs['old_password']):
            raise serializers.ValidationError({'old_password': 'Incorrect current password.'})
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        validate_strong_password(attrs['new_password'], user)
        ok, msg = check_password_history(user, attrs['new_password'])
        if not ok:
            raise serializers.ValidationError({'new_password': msg})
        return attrs


class UserDeviceSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserDevice
        fields = ['id', 'device_id', 'device_name', 'ip_address', 'is_active', 'last_used', 'created_at']
        read_only_fields = ['id', 'last_used', 'created_at']
