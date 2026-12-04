from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


User = get_user_model()


class CustomerRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,                    # This ensures that the password is not included in the serialized output.
        validators=[validate_password]
    )

    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "first_name",
            "last_name",
            "username",
            "email",
            "password",
            "password2",
        ]

    def validate(self, attrs):
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError({
                "password": "Passwords do not match."
            })

        return attrs

    def create(self, validated_data):
        validated_data.pop("password2")

        user = User.objects.create_user(
            **validated_data,
            role=User.Role.CUSTOMER
        )
        return user


# authentication login 
class FoodlyTokenObtainPairSerializer(TokenObtainPairSerializer):

    def validate(self, attrs):
        raw_identifier = (attrs.get(self.username_field) or "").strip()
        if raw_identifier:
            matched_user = (
                User.objects.filter(username__iexact=raw_identifier).first()
                or User.objects.filter(email__iexact=raw_identifier).first()
            )
            if matched_user:
                attrs[self.username_field] = matched_user.username

        data = super().validate(attrs)

        data['user'] = {
            "id": self.user.id,
            "username": self.user.username,
            "email": self.user.email,
            "role": self.user.role,
        }
        return data


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(
        write_only=True,
        validators=[validate_password],
    )
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError(
                {"confirm_password": "Passwords do not match."}
            )
        return attrs


class GoogleAuthSerializer(serializers.Serializer):
    credential = serializers.CharField()
