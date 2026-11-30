import random
from decimal import Decimal
from django.db import transaction
from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ["id", "dish_id", "dish_name", "quantity", "unit_price"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)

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
            "subtotal",
            "delivery_fee",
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
            "subtotal",
            "delivery_fee",
            "total_amount",
            "estimated_prep_minutes",
            "created_at",
        ]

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
        total_amount = subtotal + delivery_fee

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
            total_amount=total_amount,
            **validated_data,
        )

        OrderItem.objects.bulk_create(
            [OrderItem(order=order, **item) for item in items_data]
        )

        return order
