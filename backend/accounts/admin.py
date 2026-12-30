from django.contrib import admin
from .models import PasswordResetOTP


@admin.register(PasswordResetOTP)
class PasswordResetOTPAdmin(admin.ModelAdmin):
    list_display = ("user", "email", "created_at", "expires_at", "attempt_count", "is_verified", "is_used")
    list_filter = ("is_verified", "is_used")
    search_fields = ("user__username", "email")
    # Never display raw hashes in list view
    exclude = ("otp_hash", "reset_token_hash")
    readonly_fields = ("created_at", "last_sent_at", "expires_at", "attempt_count", "is_verified", "is_used")
