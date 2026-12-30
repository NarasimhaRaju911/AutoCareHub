from django.contrib import admin
from .models import ServiceBill, VehicleBooking


@admin.register(VehicleBooking)
class VehicleBookingAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "customer_name",
        "email",
        "vehicle_type",
        "vehicle_registration_number",
        "service_type",
        "preferred_service_date",
        "status",
    )
    list_filter = ("status", "vehicle_type", "service_type", "preferred_service_date")
    search_fields = ("customer_name", "email", "phone_number", "vehicle_registration_number")


@admin.register(ServiceBill)
class ServiceBillAdmin(admin.ModelAdmin):
    list_display = ("receipt_number", "booking", "service_charge", "parts_charge", "tax_amount", "total_amount", "payment_status")
    list_filter = ("payment_status",)
    search_fields = ("receipt_number", "booking__customer_name", "booking__vehicle_registration_number")
