import re
from rest_framework import serializers
from .models import User, UserPreference


def validate_password_strength(value):
    if len(value) < 8:
        raise serializers.ValidationError("Password minimal 8 karakter.")
    if not any(char.isdigit() for char in value):
        raise serializers.ValidationError("Password wajib memiliki minimal 1 angka.")
    return value


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'avatar_url', 'provider', 'provider_id', 'role', 'is_active', 'created_at']
        read_only_fields = ['id', 'provider', 'provider_id', 'role', 'created_at']


class RegisterSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(required=True, allow_blank=False, allow_null=False)
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password']

    def validate_username(self, value):
        if not re.match(r'^[a-zA-Z0-9_]{3,30}$', value):
            raise serializers.ValidationError(
                "Username harus berupa alfanumerik (3-30 karakter) dan hanya boleh mengandung huruf, angka, dan garis bawah."
            )
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("Username ini sudah digunakan.")
        return value

    def validate_email(self, value):
        normalized = (value or '').strip().lower()
        if not normalized:
            raise serializers.ValidationError("Email wajib diisi.")
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError(
                "Email ini sudah terdaftar. Satu email hanya dapat digunakan untuk satu akun."
            )
        return normalized

    def validate_password(self, value):
        return validate_password_strength(value)

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreference
        fields = ['id', 'preferred_length', 'maintenance_preference', 'preferred_style_tags', 'updated_at']
        read_only_fields = ['id', 'updated_at']


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True, allow_blank=False)

    def validate_email(self, value):
        return (value or '').strip().lower()


class PasswordResetConfirmSerializer(serializers.Serializer):
    token = serializers.CharField(required=True, allow_blank=False)
    new_password = serializers.CharField(required=True, write_only=True, min_length=8)

    def validate_token(self, value):
        cleaned = (value or '').strip()
        if len(cleaned) < 16:
            raise serializers.ValidationError("Token reset tidak valid.")
        return cleaned

    def validate_new_password(self, value):
        return validate_password_strength(value)
