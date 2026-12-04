import random
from decimal import Decimal
from django.db import transaction
from rest_framework import serializers
from .models import Order, OrderItem


PROMO_CODES = {
    "FOODLY20": Decimal("0.20"),
    "WELCOME10": Decimal("0.10"),
}


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ["id", "dish_id", "dish_name", "quantity", "unit_price"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)
    rider_username = serializers.CharField(source="rider.username", read_only=True, default=None)
    is_reviewed = serializers.SerializerMethodField()
    review_rating = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            "id",
            "order_code",
            "restaurant_name",
            "delivery_address",
            "latitude",
            "longitude",
            "phone",
            "notes",
            "payment_method",
            "payment_status",
            "status",
            "status_label",
            "rider",
            "rider_username",
            "rider_arrived_at_restaurant",
            "ready_for_pickup",
            "is_reviewed",
            "review_rating",
            "subtotal",
            "delivery_fee",
            "promo_code",
            "discount_amount",
            "total_amount",
            "estimated_prep_minutes",
            "items",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "order_code",
            "payment_status",
            "status",
            "status_label",
            "rider",
            "rider_username",
            "rider_arrived_at_restaurant",
            "ready_for_pickup",
            "is_reviewed",
            "review_rating",
            "subtotal",
            "delivery_fee",
            "discount_amount",
            "total_amount",
            "estimated_prep_minutes",
            "created_at",
        ]

    def get_is_reviewed(self, obj):
        return hasattr(obj, "review") and obj.review is not None

    def get_review_rating(self, obj):
        if hasattr(obj, "review") and obj.review is not None:
            return obj.review.rating
        return None

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("Order must contain at least one item.")
        return value

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop("items")
        request = self.context.get("request")
        customer = (
            request.user
            if request and request.user and request.user.is_authenticated
            else None
        )

        subtotal = sum(
            Decimal(str(item["unit_price"])) * item["quantity"]
            for item in items_data
        )
        delivery_fee = Decimal("0.00") if subtotal >= Decimal("25.00") else Decimal("2.00")

        raw_promo = (validated_data.pop("promo_code", "") or "").strip().upper()
        discount_rate = PROMO_CODES.get(raw_promo)
        if raw_promo and discount_rate is None:
            raise serializers.ValidationError({"promo_code": "Invalid promo code."})

        discount_amount = (
            (subtotal * discount_rate).quantize(Decimal("0.01"))
            if discount_rate
            else Decimal("0.00")
        )
        total_amount = max(Decimal("0.00"), subtotal - discount_amount + delivery_fee)

        payment_method = validated_data.get("payment_method", Order.PaymentMethod.COD)
        payment_status = (
            Order.PaymentStatus.PAID
            if payment_method == Order.PaymentMethod.ONLINE
            else Order.PaymentStatus.UNPAID
        )

        order_code = f"FD-{random.randint(1000, 9999)}"
        while Order.objects.filter(order_code=order_code).exists():
            order_code = f"FD-{random.randint(1000, 9999)}"

        order = Order.objects.create(
            order_code=order_code,
            customer=customer,
            payment_status=payment_status,
            status=Order.Status.PENDING_CONFIRMATION,
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            promo_code=raw_promo if discount_rate else "",
            discount_amount=discount_amount,
            total_amount=total_amount,
            **validated_data,
        )

        OrderItem.objects.bulk_create(
            [OrderItem(order=order, **item) for item in items_data]
        )

        return order
