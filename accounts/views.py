from rest_framework import status, generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import ValidationError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView
from django.contrib.auth import get_user_model
from django.db import IntegrityError
from accounts.models import UserDevice
from accounts.serializers import (
    ChangePasswordSerializer,
    ForgotPasswordSerializer,
    LoginSerializer,
    OTPVerifySerializer,
    RegisterSerializer,
    ResetPasswordSerializer,
    UserDeviceSerializer,
    UserSerializer,
)
from accounts.services import create_otp, save_password_history

User = get_user_model()


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        try:
            result = serializer.save()
        except IntegrityError:
            raise ValidationError({'detail': 'An account with this username, email, or phone already exists.'})
        return Response({
            'user': UserSerializer(result['user']).data,
            'tokens': result['tokens'],
            'message': 'Registration successful. Please verify your phone/email.',
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        result = serializer.validated_data
        return Response({
            'user': UserSerializer(result['user']).data,
            'tokens': result['tokens'],
        })


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            device_id = request.data.get('device_id')
            if device_id:
                UserDevice.objects.filter(user=request.user, device_id=device_id).update(is_active=False)
        except Exception:
            pass
        return Response({'message': 'Logged out successfully.'})


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class VerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = OTPVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        otp = serializer.validated_data['otp_record']
        if otp.user:
            if otp.otp_type == 'phone':
                otp.user.phone_verified = True
            elif otp.otp_type == 'email':
                otp.user.email_verified = True
            otp.user.save(update_fields=['phone_verified', 'email_verified'])
        return Response({'message': 'OTP verified successfully.'})


class ResendOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        phone = request.data.get('phone', '')
        email = request.data.get('email', '')
        otp_type = request.data.get('otp_type', 'phone')
        user = None
        if phone:
            try:
                user = User.objects.get(phone=phone)
            except User.DoesNotExist:
                pass
        otp = create_otp(user=user, phone=phone, email=email, otp_type=otp_type)
        return Response({'message': 'OTP sent successfully.', 'expires_in': 600})


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        create_otp(user=user, phone=user.phone, otp_type='password_reset')
        return Response({'message': 'OTP sent to your registered mobile number.'})


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        save_password_history(user)
        return Response({'message': 'Password reset successful. Please login.'})


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save()
        save_password_history(request.user)
        return Response({'message': 'Password changed successfully.'})


class DeviceListView(generics.ListAPIView):
    serializer_class = UserDeviceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserDevice.objects.filter(user=self.request.user, is_active=True)


class RevokeDeviceView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, device_id):
        UserDevice.objects.filter(user=request.user, device_id=device_id).update(is_active=False)
        return Response({'message': 'Device revoked successfully.'})
