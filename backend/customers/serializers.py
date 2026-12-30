from rest_framework import serializers
from .models import CustomerProfile


class CustomerProfileSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(source="user.id", read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    full_name = serializers.CharField(max_length=150, required=False)
    is_admin = serializers.BooleanField(source="user.is_staff", read_only=True)
    role = serializers.SerializerMethodField()

    class Meta:
        model = CustomerProfile
        fields = [
            "id",
            "username",
            "email",
            "full_name",
            "phone_number",
            "address",
            "city",
            "is_admin",
            "role",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def get_role(self, obj):
        return "admin" if obj.user.is_staff else "customer"

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["full_name"] = instance.user.get_full_name() or instance.user.username
        return data

    def update(self, instance, validated_data):
        full_name = validated_data.pop("full_name", None)
        if full_name is not None:
            parts = full_name.strip().split(" ", 1)
            instance.user.first_name = parts[0]
            instance.user.last_name = parts[1] if len(parts) > 1 else ""
            instance.user.save(update_fields=["first_name", "last_name"])

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance
