from django.urls import path
from .views import (
    AdminBillUpdateView,
    AdminBookingDeleteView,
    AdminBookingListView,
    AdminBookingStatusUpdateView,
    BookingDetailView,
    BookingListCreateView,
    BookingReceiptView,
)

urlpatterns = [
    # Customer booking endpoints
    path("bookings/", BookingListCreateView.as_view(), name="booking-list-create"),
    path("bookings/<int:booking_id>/", BookingDetailView.as_view(), name="booking-detail"),
    path("bookings/<int:booking_id>/receipt/", BookingReceiptView.as_view(), name="booking-receipt"),
    # Admin booking endpoints
    path("admin/bookings/", AdminBookingListView.as_view(), name="admin-booking-list"),
    path("admin/bookings/<int:booking_id>/status/", AdminBookingStatusUpdateView.as_view(), name="admin-booking-status"),
    path("admin/bookings/<int:booking_id>/bill/", AdminBillUpdateView.as_view(), name="admin-booking-bill"),
    path("admin/bookings/<int:booking_id>/", AdminBookingDeleteView.as_view(), name="admin-booking-delete"),
]
