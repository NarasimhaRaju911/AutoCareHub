from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import CustomerProfile
from .serializers import CustomerProfileSerializer


class ProfileView(APIView):
    """
    GET /api/profile/ - Fetch logged-in user's profile.
    PATCH /api/profile/ - Update logged-in user's profile details.
    """

    permission_classes = [IsAuthenticated]

    def _get_or_create_profile(self, user):
        profile, _ = CustomerProfile.objects.get_or_create(user=user)
        return profile

    def get(self, request):
        profile = self._get_or_create_profile(request.user)
        serializer = CustomerProfileSerializer(profile)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def patch(self, request):
        profile = self._get_or_create_profile(request.user)
        serializer = CustomerProfileSerializer(profile, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(
            {"message": "Profile updated successfully.", "profile": serializer.data},
            status=status.HTTP_200_OK,
        )
