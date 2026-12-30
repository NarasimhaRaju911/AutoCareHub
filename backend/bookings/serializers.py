from django.utils import timezone
from rest_framework import serializers
from .models import ServiceBill, VehicleBooking


class ServiceBillSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceBill
        fields = [
            "id",
            "receipt_number",
            "service_charge",
            "parts_charge",
            "tax_amount",
            "total_amount",
            "payment_status",
            "notes",
            "generated_at",
            "updated_at",
        ]
        read_only_fields = ["id", "receipt_number", "total_amount", "generated_at", "updated_at"]


class AdminBillUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceBill
        fields = ["service_charge", "parts_charge", "tax_amount", "payment_status", "notes"]

    def validate_service_charge(self, value):
        if value < 0:
            raise serializers.ValidationError("Service charge cannot be negative.")
        return value

    def validate_parts_charge(self, value):
        if value < 0:
            raise serializers.ValidationError("Parts charge cannot be negative.")
        return value

    def validate_tax_amount(self, value):
        if value < 0:
            raise serializers.ValidationError("Tax amount cannot be negative.")
        return value


class VehicleBookingSerializer(serializers.ModelSerializer):
    customer_id = serializers.IntegerField(source="customer.id", read_only=True)
    bill = ServiceBillSerializer(read_only=True)

    class Meta:
        model = VehicleBooking
        fields = [
            "id",
            "customer_id",
            "customer_name",
            "email",
            "phone_number",
            "vehicle_type",
            "vehicle_registration_number",
            "service_type",
            "preferred_service_date",
            "additional_description",
            "status",
            "bill",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "customer_id", "status", "bill", "created_at", "updated_at"]

    def validate_preferred_service_date(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError("Preferred service date cannot be in the past.")
        return value

    def validate_vehicle_registration_number(self, value):
        cleaned = value.strip().upper()
        if len(cleaned) < 4:
            raise serializers.ValidationError("Enter a valid vehicle registration number.")
        return cleaned


class CustomerBookingUpdateSerializer(serializers.ModelSerializer):
    """
    Allows customers to cancel their own pending bookings or update details while pending.
    Customers cannot set status to Confirmed, In Progress, or Completed.
    """

    class Meta:
        model = VehicleBooking
        fields = [
            "vehicle_type",
            "vehicle_registration_number",
            "service_type",
            "preferred_service_date",
            "additional_description",
            "status",
        ]

    def validate_status(self, value):
        if value != "Cancelled":
            raise serializers.ValidationError("Customers can only cancel a pending booking.")
        return value

    def validate_preferred_service_date(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError("Preferred service date cannot be in the past.")
        return value

    def validate_vehicle_registration_number(self, value):
        cleaned = value.strip().upper()
        if len(cleaned) < 4:
            raise serializers.ValidationError("Enter a valid vehicle registration number.")
        return cleaned


class AdminBookingStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = VehicleBooking
        fields = ["status"]

    def validate_status(self, value):
        valid_statuses = [choice[0] for choice in VehicleBooking.STATUS_CHOICES]
        if value not in valid_statuses:
            raise serializers.ValidationError(f"Status must be one of: {', '.join(valid_statuses)}")
        return value
