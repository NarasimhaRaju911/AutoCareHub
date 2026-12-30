import logging
import secrets
from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.core.mail import send_mail
from django.utils import timezone
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import PasswordResetOTP
from .serializers import (
    ChangePasswordSerializer,
    ForgotPasswordSerializer,
    LoginSerializer,
    RegisterSerializer,
    ResetPasswordSerializer,
    VerifyOTPSerializer,
)

logger = logging.getLogger(__name__)

GENERIC_OTP_MESSAGE = (
    "If an account is registered with this email address, a 6-digit OTP has been sent. "
    "It expires in 5 minutes."
)


def _generate_6_digit_otp() -> str:
    return f"{secrets.randbelow(900000) + 100000}"


def _send_otp_email(recipient_email: str, user_name: str, otp_code: str) -> None:
    subject = "Password Reset OTP - Vehicle Service Booking System"
    message = (
        f"Hello {user_name},\n\n"
        f"We received a request to reset your password.\n"
        f"Your 6-digit One-Time Password (OTP) is:\n\n"
        f"    {otp_code}\n\n"
        f"This OTP is valid for 5 minutes.\n"
        f"If you did not request a password reset, please ignore this email.\n\n"
        f"Thank you,\n"
        f"Vehicle Service Booking Team"
    )
    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[recipient_email],
        fail_silently=False,
    )


def _serialize_user(user: User) -> dict:
    phone_number = ""
    if hasattr(user, "profile"):
        phone_number = user.profile.phone_number
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "full_name": user.get_full_name() or user.username,
        "phone_number": phone_number,
        "is_admin": user.is_staff,
        "role": "admin" if user.is_staff else "customer",
    }


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {
                "message": "Account registered successfully.",
                "token": token.key,
                "user": _serialize_user(user),
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        identifier = serializer.validated_data["email"].strip()
        password = serializer.validated_data["password"]

        # Allow login with email (normal customers) or username (Django admin superusers)
        user_obj = User.objects.filter(email__iexact=identifier).first()
        username = user_obj.username if user_obj else identifier

        user = authenticate(request, username=username, password=password)
        if user is None:
            return Response(
                {"error": "Invalid email/username or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {
                "message": "Login successful.",
                "token": token.key,
                "user": _serialize_user(user),
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response({"message": "Logged out successfully."}, status=status.HTTP_200_OK)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user = request.user
        if not user.check_password(serializer.validated_data["current_password"]):
            return Response(
                {"current_password": ["Current password is incorrect."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(serializer.validated_data["new_password"])
        user.save()

        # Issue a fresh token and invalidate the old one
        Token.objects.filter(user=user).delete()
        new_token = Token.objects.create(user=user)

        return Response(
            {"message": "Password changed successfully.", "token": new_token.key},
            status=status.HTTP_200_OK,
        )


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data["email"]
        user = User.objects.filter(email__iexact=email, is_active=True).first()

        if user:
            latest = (
                PasswordResetOTP.objects.filter(user=user, is_used=False)
                .order_by("-created_at")
                .first()
            )
            if latest:
                allowed, _ = latest.can_resend()
                if not allowed:
                    # Do not leak account existence — still return generic message
                    return Response(
                        {"message": GENERIC_OTP_MESSAGE, "resend_cooldown": 60},
                        status=status.HTTP_200_OK,
                    )

            # Invalidate previous unused OTPs for this user
            PasswordResetOTP.objects.filter(user=user, is_used=False).update(is_used=True)

            raw_otp = _generate_6_digit_otp()
            otp_record = PasswordResetOTP(
                user=user,
                email=user.email,
                expires_at=PasswordResetOTP.default_expiry(),
                last_sent_at=timezone.now(),
            )
            otp_record.set_otp(raw_otp)
            otp_record.save()

            try:
                _send_otp_email(user.email, user.get_full_name() or user.username, raw_otp)
            except Exception as exc:
                # Never log OTPs, passwords, or email credentials!
                logger.error("Failed to send password reset OTP email via SMTP (%s).", type(exc).__name__)

        # Never reveal whether the email address is registered
        return Response(
            {"message": GENERIC_OTP_MESSAGE, "resend_cooldown": 60},
            status=status.HTTP_200_OK,
        )


class ResendOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data["email"]
        user = User.objects.filter(email__iexact=email, is_active=True).first()

        if user:
            latest = (
                PasswordResetOTP.objects.filter(user=user, is_used=False)
                .order_by("-created_at")
                .first()
            )
            if latest:
                allowed, wait_seconds = latest.can_resend()
                if not allowed:
                    return Response(
                        {
                            "message": GENERIC_OTP_MESSAGE,
                            "resend_cooldown": wait_seconds,
                        },
                        status=status.HTTP_200_OK,
                    )

            PasswordResetOTP.objects.filter(user=user, is_used=False).update(is_used=True)

            raw_otp = _generate_6_digit_otp()
            otp_record = PasswordResetOTP(
                user=user,
                email=user.email,
                expires_at=PasswordResetOTP.default_expiry(),
                last_sent_at=timezone.now(),
            )
            otp_record.set_otp(raw_otp)
            otp_record.save()

            try:
                _send_otp_email(user.email, user.get_full_name() or user.username, raw_otp)
            except Exception as exc:
                logger.error("Failed to resend password reset OTP email via SMTP (%s).", type(exc).__name__)

        return Response(
            {"message": GENERIC_OTP_MESSAGE, "resend_cooldown": 60},
            status=status.HTTP_200_OK,
        )


class VerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data["email"]
        raw_otp = serializer.validated_data["otp"]
        max_attempts = getattr(settings, "OTP_MAX_ATTEMPTS", 5)

        otp_record = (
            PasswordResetOTP.objects.filter(email__iexact=email, is_used=False)
            .order_by("-created_at")
            .first()
        )

        if not otp_record:
            return Response(
                {"error": "Invalid or expired OTP. Please request a new OTP."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if otp_record.is_expired():
            otp_record.is_used = True
            otp_record.save(update_fields=["is_used"])
            return Response(
                {"error": "This OTP has expired. Please request a new OTP."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if otp_record.attempt_count >= max_attempts:
            otp_record.is_used = True
            otp_record.save(update_fields=["is_used"])
            return Response(
                {"error": "Maximum OTP attempts exceeded. Please request a new OTP."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not otp_record.verify_otp(raw_otp):
            otp_record.attempt_count += 1
            if otp_record.attempt_count >= max_attempts:
                otp_record.is_used = True
            otp_record.save(update_fields=["attempt_count", "is_used"])
            remaining = max(0, max_attempts - otp_record.attempt_count)
            return Response(
                {
                    "error": (
                        f"Incorrect OTP. {remaining} attempt(s) remaining."
                        if remaining > 0
                        else "Maximum OTP attempts exceeded. Please request a new OTP."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # OTP is valid — generate a secure reset authorization token (stored hashed)
        raw_reset_token = secrets.token_urlsafe(32)
        otp_record.is_verified = True
        otp_record.set_reset_token(raw_reset_token)
        otp_record.save(update_fields=["is_verified", "reset_token_hash"])

        return Response(
            {
                "message": "OTP verified successfully. You may now reset your password.",
                "reset_token": raw_reset_token,
            },
            status=status.HTTP_200_OK,
        )


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data["email"]
        raw_reset_token = serializer.validated_data["reset_token"]
        new_password = serializer.validated_data["new_password"]

        otp_record = (
            PasswordResetOTP.objects.filter(
                email__iexact=email,
                is_verified=True,
                is_used=False,
            )
            .order_by("-created_at")
            .first()
        )

        if not otp_record or otp_record.is_expired():
            if otp_record:
                otp_record.is_used = True
                otp_record.save(update_fields=["is_used"])
            return Response(
                {"error": "Reset session expired or invalid. Please start again."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not otp_record.verify_reset_token(raw_reset_token):
            return Response(
                {"error": "Invalid reset authorization token."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = otp_record.user
        user.set_password(new_password)
        user.save()

        # Invalidate the OTP and reset authorization immediately
        otp_record.is_used = True
        otp_record.reset_token_hash = ""
        otp_record.save(update_fields=["is_used", "reset_token_hash"])

        # Revoke any old login tokens
        Token.objects.filter(user=user).delete()

        return Response(
            {"message": "Password reset successfully. Please log in with your new password."},
            status=status.HTTP_200_OK,
        )
