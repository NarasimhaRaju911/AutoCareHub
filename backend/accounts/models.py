from datetime import timedelta
from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from django.contrib.auth.models import User
from django.db import models
from django.utils import timezone


class PasswordResetOTP(models.Model):
    """
    Stores hashed 6-digit password reset OTPs and hashed reset tokens.
    Never stores raw OTP codes or raw reset tokens in plain text.
    """

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="password_reset_otps",
    )
    email = models.EmailField()
    otp_hash = models.CharField(max_length=255)
    reset_token_hash = models.CharField(max_length=255, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    last_sent_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField()
    attempt_count = models.PositiveIntegerField(default=0)
    is_verified = models.BooleanField(default=False)
    is_used = models.BooleanField(default=False)

    class Meta:
        db_table = "password_reset_otps"
        ordering = ["-created_at"]

    def set_otp(self, raw_otp: str):
        self.otp_hash = make_password(raw_otp)

    def verify_otp(self, raw_otp: str) -> bool:
        return check_password(raw_otp, self.otp_hash)

    def set_reset_token(self, raw_token: str):
        self.reset_token_hash = make_password(raw_token)

    def verify_reset_token(self, raw_token: str) -> bool:
        if not self.reset_token_hash:
            return False
        return check_password(raw_token, self.reset_token_hash)

    def is_expired(self) -> bool:
        return timezone.now() > self.expires_at

    def can_resend(self) -> tuple[bool, int]:
        cooldown = getattr(settings, "OTP_RESEND_COOLDOWN_SECONDS", 60)
        elapsed = (timezone.now() - self.last_sent_at).total_seconds()
        if elapsed >= cooldown:
            return True, 0
        return False, int(cooldown - elapsed) + 1

    @classmethod
    def default_expiry(cls):
        minutes = getattr(settings, "OTP_EXPIRY_MINUTES", 5)
        return timezone.now() + timedelta(minutes=minutes)

    def __str__(self):
        return f"PasswordResetOTP(user={self.user.username}, verified={self.is_verified}, used={self.is_used})"
