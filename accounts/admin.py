from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from accounts.models import User, UserDevice, OTPVerification, LoginAttempt


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'phone', 'role', 'is_locked', 'date_joined']
    list_filter = ['role', 'is_active', 'email_verified', 'phone_verified']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Extra', {'fields': ('role', 'phone', 'avatar', 'email_verified', 'phone_verified', 'is_locked')}),
    )


admin.site.register(UserDevice)
admin.site.register(OTPVerification)
admin.site.register(LoginAttempt)
