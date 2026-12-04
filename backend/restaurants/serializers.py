from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from .models import Restaurant, MenuItem, RestaurantReview

User = get_user_model()


class RestaurantOwnerRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True)
    restaurant_name = serializers.CharField(write_only=True)
    cuisine = serializers.CharField(write_only=True, required=False, default="")
    restaurant_address = serializers.CharField(write_only=True, required=False, default="")
    restaurant_phone = serializers.CharField(write_only=True, required=False, default="")

    class Meta:
        model = User
        fields = [
            "first_name", "last_name", "username", "email",
            "password", "password2",
            "restaurant_name", "cuisine", "restaurant_address", "restaurant_phone",
        ]

    def validate(self, attrs):
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        restaurant_name = validated_data.pop("restaurant_name")
        cuisine = validated_data.pop("cuisine", "")
        restaurant_address = validated_data.pop("restaurant_address", "")
        restaurant_phone = validated_data.pop("restaurant_phone", "")
        validated_data.pop("password2")

        user = User.objects.create_user(
            **validated_data,
            role=User.Role.RESTAURANT,
        )
        Restaurant.objects.create(
            owner=user,
            name=restaurant_name,
            cuisine=cuisine,
            address=restaurant_address,
            phone=restaurant_phone,
            is_approved=False,
        )
        return user


class MenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItem
        fields = ["id", "name", "description", "price", "category", "image_url", "is_available"]


class RestaurantSerializer(serializers.ModelSerializer):
    menu_items = MenuItemSerializer(many=True, read_only=True)
    owner_username = serializers.CharField(source="owner.username", read_only=True)

    class Meta:
        model = Restaurant
        fields = [
            "id", "name", "cuisine", "address", "phone", "description",
            "logo_url", "opening_hours", "is_active", "is_approved",
            "owner_username", "menu_items", "created_at",
        ]
        read_only_fields = ["id", "is_approved", "owner_username", "menu_items", "created_at"]


class RestaurantReviewSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()

    class Meta:
        model = RestaurantReview
        fields = [
            "id",
            "restaurant_name",
            "rating",
            "restaurant_tags",
            "comment",
            "rider_rating",
            "rider_tags",
            "rider_comment",
            "customer_name",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "restaurant_name",
            "customer_name",
            "created_at",
        ]

    def get_customer_name(self, obj):
        if obj.customer:
            full = obj.customer.get_full_name().strip()
            return full or obj.customer.username
        return "Customer"
