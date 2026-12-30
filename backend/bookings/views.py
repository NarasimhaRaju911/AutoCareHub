from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminUserRole
from .models import ServiceBill, VehicleBooking
from .serializers import (
    AdminBillUpdateSerializer,
    AdminBookingStatusSerializer,
    CustomerBookingUpdateSerializer,
    ServiceBillSerializer,
    VehicleBookingSerializer,
)


class BookingListCreateView(APIView):
    """
    GET  /api/bookings/ - List bookings for the logged-in customer only.
    POST /api/bookings/ - Create a new vehicle service booking.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        bookings = (
            VehicleBooking.objects.filter(customer=request.user)
            .select_related("bill")
            .order_by("-created_at")
        )
        serializer = VehicleBookingSerializer(bookings, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = VehicleBookingSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        booking = serializer.save(customer=request.user, status="Pending")
        ServiceBill.create_for_booking(booking)
        return Response(
            {
                "message": "Vehicle service booked successfully!",
                "booking": VehicleBookingSerializer(booking).data,
            },
            status=status.HTTP_201_CREATED,
        )


class BookingDetailView(APIView):
    """
    GET    /api/bookings/<id>/ - View a single booking (owner only).
    PATCH  /api/bookings/<id>/ - Cancel or update a pending booking (owner only).
    DELETE /api/bookings/<id>/ - Delete a pending/cancelled booking (owner only).
    """

    permission_classes = [IsAuthenticated]

    def _get_customer_booking(self, request, booking_id):
        # Strictly scope to request.user so customers can never access other customers' bookings
        return get_object_or_404(VehicleBooking, id=booking_id, customer=request.user)

    def get(self, request, booking_id):
        booking = self._get_customer_booking(request, booking_id)
        return Response(VehicleBookingSerializer(booking).data, status=status.HTTP_200_OK)

    def patch(self, request, booking_id):
        booking = self._get_customer_booking(request, booking_id)
        if booking.status != "Pending":
            return Response(
                {"error": "Only pending bookings can be modified or cancelled by a customer."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = CustomerBookingUpdateSerializer(booking, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(
            {
                "message": "Booking updated successfully.",
                "booking": VehicleBookingSerializer(booking).data,
            },
            status=status.HTTP_200_OK,
        )

    def delete(self, request, booking_id):
        booking = self._get_customer_booking(request, booking_id)
        if booking.status not in ("Pending", "Cancelled"):
            return Response(
                {"error": "Only pending or cancelled bookings can be deleted."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        booking.delete()
        return Response({"message": "Booking deleted successfully."}, status=status.HTTP_200_OK)


class AdminBookingListView(APIView):
    """
    GET /api/admin/bookings/ - Admin view of all customer bookings.
    """

    permission_classes = [IsAdminUserRole]

    def get(self, request):
        status_filter = request.query_params.get("status")
        queryset = (
            VehicleBooking.objects.select_related("customer", "bill")
            .all()
            .order_by("-created_at")
        )
        if status_filter and status_filter != "All":
            queryset = queryset.filter(status=status_filter)

        serializer = VehicleBookingSerializer(queryset, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class AdminBookingStatusUpdateView(APIView):
    """
    PATCH /api/admin/bookings/<id>/status/ - Admin updates booking status.
    """

    permission_classes = [IsAdminUserRole]

    def patch(self, request, booking_id):
        booking = get_object_or_404(VehicleBooking, id=booking_id)
        serializer = AdminBookingStatusSerializer(booking, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(
            {
                "message": f"Booking status updated to {booking.status}.",
                "booking": VehicleBookingSerializer(booking).data,
            },
            status=status.HTTP_200_OK,
        )


class AdminBookingDeleteView(APIView):
    """
    DELETE /api/admin/bookings/<id>/ - Admin deletes any booking.
    """

    permission_classes = [IsAdminUserRole]

    def delete(self, request, booking_id):
        booking = get_object_or_404(VehicleBooking, id=booking_id)
        booking.delete()
        return Response({"message": "Booking deleted by admin."}, status=status.HTTP_200_OK)


def _get_or_create_bill(booking: VehicleBooking) -> ServiceBill:
    if hasattr(booking, "bill"):
        return booking.bill
    return ServiceBill.create_for_booking(booking)


class BookingReceiptView(APIView):
    """
    GET /api/bookings/<id>/receipt/ - View full itemized bill receipt (owner or admin).
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, booking_id):
        if request.user.is_staff:
            booking = get_object_or_404(VehicleBooking, id=booking_id)
        else:
            booking = get_object_or_404(VehicleBooking, id=booking_id, customer=request.user)

        bill = _get_or_create_bill(booking)
        return Response(
            {
                "booking": VehicleBookingSerializer(booking).data,
                "bill": ServiceBillSerializer(bill).data,
            },
            status=status.HTTP_200_OK,
        )


class AdminBillUpdateView(APIView):
    """
    PATCH /api/admin/bookings/<id>/bill/ - Admin updates service charges, tax, and payment status.
    """

    permission_classes = [IsAdminUserRole]

    def patch(self, request, booking_id):
        booking = get_object_or_404(VehicleBooking, id=booking_id)
        bill = _get_or_create_bill(booking)
        serializer = AdminBillUpdateSerializer(bill, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(
            {
                "message": "Bill receipt updated successfully.",
                "bill": ServiceBillSerializer(bill).data,
            },
            status=status.HTTP_200_OK,
        )
