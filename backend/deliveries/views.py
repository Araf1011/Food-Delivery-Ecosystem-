from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from orders.models import Order
from orders.serializers import OrderSerializer
from .serializers import RiderRegistrationSerializer


def _is_rider(user):
    return bool(
        user
        and user.is_authenticated
        and (getattr(user, "role", "") == "RIDER" or user.is_staff)
    )


class RiderRegisterView(generics.CreateAPIView):
    serializer_class = RiderRegistrationSerializer
    permission_classes = [permissions.AllowAny]


ACTIVE_DELIVERY_STATUSES = [
    Order.Status.PENDING_CONFIRMATION,
    Order.Status.CONFIRMED,
    Order.Status.PREPARING,
    Order.Status.OUT_FOR_DELIVERY,
]


class RiderOrdersView(generics.ListAPIView):
    """
    Lists orders relevant to the logged-in rider:
    - Available pickups (confirmed, preparing, or out_for_delivery & rider is null)
    - Active & completed deliveries assigned to this rider
    """
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not _is_rider(user):
            return Order.objects.none()
        return (
            Order.objects.prefetch_related("items")
            .filter(
                Q(status__in=ACTIVE_DELIVERY_STATUSES, rider__isnull=True)
                | Q(rider=user)
            )
            .order_by("-created_at")
        )


class RiderAcceptOrderView(APIView):
    """Claim an available confirmed/preparing/out_for_delivery order."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        if not _is_rider(request.user):
            return Response(
                {"detail": "Rider access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        order = get_object_or_404(Order, pk=pk)
        if order.status not in ACTIVE_DELIVERY_STATUSES:
            return Response(
                {"detail": "Only confirmed or ready orders can be accepted."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if order.rider is not None and order.rider_id != request.user.id:
            return Response(
                {"detail": "This order has already been claimed by another rider."},
                status=status.HTTP_409_CONFLICT,
            )

        order.rider = request.user
        order.save(update_fields=["rider", "updated_at"])
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)


class RiderArrivedView(APIView):
    """Mark that the assigned rider has arrived at the restaurant."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        if not _is_rider(request.user):
            return Response(
                {"detail": "Rider access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        order = get_object_or_404(Order, pk=pk)
        if order.rider_id != request.user.id and not request.user.is_staff:
            return Response(
                {"detail": "You can only update orders assigned to you."},
                status=status.HTTP_403_FORBIDDEN,
            )
        if order.status == Order.Status.DELIVERED:
            return Response(
                {"detail": "Order has already been delivered."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        order.rider_arrived_at_restaurant = True
        order.save(update_fields=["rider_arrived_at_restaurant", "updated_at"])
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)


class RiderPickupOrderView(APIView):
    """Mark a claimed order as picked up and out for delivery (On Rider for customer)."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        if not _is_rider(request.user):
            return Response(
                {"detail": "Rider access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        order = get_object_or_404(Order, pk=pk)
        if order.rider_id != request.user.id and not request.user.is_staff:
            return Response(
                {"detail": "You can only pick up orders assigned to you."},
                status=status.HTTP_403_FORBIDDEN,
            )
        if order.status == Order.Status.DELIVERED:
            return Response(
                {"detail": "Order has already been delivered."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        order.status = Order.Status.OUT_FOR_DELIVERY
        order.save(update_fields=["status", "updated_at"])
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)


class RiderDeliverOrderView(APIView):
    """Mark a claimed order as delivered (and COD as paid)."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        if not _is_rider(request.user):
            return Response(
                {"detail": "Rider access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        order = get_object_or_404(Order, pk=pk)
        if order.rider_id != request.user.id and not request.user.is_staff:
            return Response(
                {"detail": "You can only complete deliveries assigned to you."},
                status=status.HTTP_403_FORBIDDEN,
            )
        if order.status != Order.Status.OUT_FOR_DELIVERY:
            return Response(
                {"detail": "Please mark the order as Picked Up / Out for Delivery first."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        order.status = Order.Status.DELIVERED
        update_fields = ["status", "updated_at"]
        if order.payment_method == Order.PaymentMethod.COD:
            order.payment_status = Order.PaymentStatus.PAID
            update_fields.append("payment_status")
        order.save(update_fields=update_fields)
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)
