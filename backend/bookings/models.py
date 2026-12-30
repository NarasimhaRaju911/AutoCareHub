from django.contrib.auth.models import User
from django.core.validators import RegexValidator
from django.db import models

phone_validator = RegexValidator(
    regex=r"^[0-9+\-\s()]{7,20}$",
    message="Enter a valid phone number.",
)


class VehicleBooking(models.Model):
    """
    Stores all vehicle service bookings created by customers.
    """

    VEHICLE_TYPE_CHOICES = [
        ("Bike", "Bike"),
        ("Car", "Car"),
    ]

    SERVICE_TYPE_CHOICES = [
        ("General Service", "General Service"),
        ("Oil Change", "Oil Change"),
        ("Engine Repair", "Engine Repair"),
        ("Water Wash", "Water Wash"),
        ("Brake Repair", "Brake Repair"),
        ("Battery Check", "Battery Check"),
    ]

    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Confirmed", "Confirmed"),
        ("In Progress", "In Progress"),
        ("Completed", "Completed"),
        ("Cancelled", "Cancelled"),
    ]

    customer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="vehicle_bookings",
    )
    customer_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone_number = models.CharField(max_length=20, validators=[phone_validator])
    vehicle_type = models.CharField(max_length=20, choices=VEHICLE_TYPE_CHOICES)
    vehicle_registration_number = models.CharField(max_length=30)
    service_type = models.CharField(max_length=50, choices=SERVICE_TYPE_CHOICES)
    preferred_service_date = models.DateField()
    additional_description = models.TextField(blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Pending")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "vehicle_bookings"
        ordering = ["-created_at"]

    def __str__(self):
        return f"#{self.id} - {self.customer_name} - {self.vehicle_type} ({self.service_type}) [{self.status}]"


# Standard base pricing (in INR) by Vehicle Type and Service Type
DEFAULT_SERVICE_PRICES = {
    "Bike": {
        "General Service": 799,
        "Oil Change": 499,
        "Engine Repair": 1999,
        "Water Wash": 199,
        "Brake Repair": 449,
        "Battery Check": 249,
    },
    "Car": {
        "General Service": 2499,
        "Oil Change": 1499,
        "Engine Repair": 4999,
        "Water Wash": 499,
        "Brake Repair": 1299,
        "Battery Check": 499,
    },
}


class ServiceBill(models.Model):
    """
    Stores the itemized service bill and receipt details for a VehicleBooking.
    """

    PAYMENT_STATUS_CHOICES = [
        ("Unpaid", "Unpaid"),
        ("Paid", "Paid"),
    ]

    booking = models.OneToOneField(
        VehicleBooking,
        on_delete=models.CASCADE,
        related_name="bill",
    )
    receipt_number = models.CharField(max_length=30, unique=True, blank=True)
    service_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    parts_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    payment_status = models.CharField(
        max_length=20, choices=PAYMENT_STATUS_CHOICES, default="Unpaid"
    )
    notes = models.TextField(blank=True, default="")
    generated_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "service_bills"
        ordering = ["-generated_at"]

    def recalculate_total(self):
        subtotal = float(self.service_charge) + float(self.parts_charge)
        # Default 18% GST if tax_amount was not manually overridden, or keep calculated
        self.total_amount = round(subtotal + float(self.tax_amount), 2)

    def save(self, *args, **kwargs):
        if not self.receipt_number and self.booking_id:
            self.receipt_number = f"INV-{self.booking.created_at.year if self.booking.created_at else 2026}-{self.booking_id:04d}"
        self.recalculate_total()
        super().save(*args, **kwargs)

    @classmethod
    def create_for_booking(cls, booking: VehicleBooking):
        base_price = DEFAULT_SERVICE_PRICES.get(booking.vehicle_type, {}).get(
            booking.service_type, 999
        )
        tax = round(base_price * 0.18, 2)
        bill = cls(
            booking=booking,
            service_charge=base_price,
            parts_charge=0,
            tax_amount=tax,
            payment_status="Unpaid",
        )
        bill.save()
        return bill

    def __str__(self):
        return f"{self.receipt_number} - ₹{self.total_amount} ({self.payment_status})"
