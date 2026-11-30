from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from .models import Restaurant, MenuItem
from .serializers import (
    RestaurantOwnerRegistrationSerializer,
    RestaurantSerializer,
    MenuItemSerializer,
)
from orders.models import Order
from orders.serializers import OrderSerializer


class RestaurantOwnerRegisterView(generics.CreateAPIView):
    serializer_class = RestaurantOwnerRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {"detail": "Restaurant account created. Awaiting admin approval."},
            status=status.HTTP_201_CREATED,
        )


class MyRestaurantView(generics.RetrieveUpdateAPIView):
    """Get or update the logged-in restaurant owner's restaurant info."""
    serializer_class = RestaurantSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return get_object_or_404(Restaurant, owner=self.request.user)


def _get_restaurant_order(user, pk):
    if getattr(user, "role", "") != "RESTAURANT" and not user.is_staff:
        return None
    if user.is_staff:
        return get_object_or_404(Order, pk=pk)
    restaurant = get_object_or_404(Restaurant, owner=user)
    return get_object_or_404(Order, pk=pk, restaurant_name__iexact=restaurant.name)


class RestaurantOrdersView(generics.ListAPIView):
    """List all orders belonging to this restaurant (by restaurant_name matching)."""
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if getattr(user, "role", "") != "RESTAURANT":
            return Order.objects.none()
        try:
            restaurant = Restaurant.objects.get(owner=user)
        except Restaurant.DoesNotExist:
            return Order.objects.none()
        return Order.objects.prefetch_related("items").filter(
            restaurant_name__iexact=restaurant.name
        ).order_by("-created_at")


class RestaurantConfirmOrderView(APIView):
    """Restaurant confirms a pending order."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        order = _get_restaurant_order(request.user, pk)
        if order is None:
            return Response({"detail": "Restaurant access required."}, status=status.HTTP_403_FORBIDDEN)
        prep_minutes = request.data.get("estimated_prep_minutes")
        update_fields = ["status", "updated_at"]
        if prep_minutes is not None:
            try:
                order.estimated_prep_minutes = max(1, int(prep_minutes))
                update_fields.append("estimated_prep_minutes")
            except (TypeError, ValueError):
                pass
        order.status = Order.Status.CONFIRMED
        order.save(update_fields=update_fields)
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)


class RestaurantPrepareOrderView(APIView):
    """Restaurant marks order as preparing."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        order = _get_restaurant_order(request.user, pk)
        if order is None:
            return Response({"detail": "Restaurant access required."}, status=status.HTTP_403_FORBIDDEN)
        order.status = Order.Status.PREPARING
        order.save(update_fields=["status", "updated_at"])
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)


class RestaurantReadyOrderView(APIView):
    """Restaurant marks order ready for rider (out_for_delivery)."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        order = _get_restaurant_order(request.user, pk)
        if order is None:
            return Response({"detail": "Restaurant access required."}, status=status.HTTP_403_FORBIDDEN)
        order.status = Order.Status.OUT_FOR_DELIVERY
        order.save(update_fields=["status", "updated_at"])
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)


class RestaurantDeclineOrderView(APIView):
    """Restaurant declines and deletes a pending order."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        order = _get_restaurant_order(request.user, pk)
        if order is None:
            return Response({"detail": "Restaurant access required."}, status=status.HTTP_403_FORBIDDEN)
        code = order.order_code
        order.delete()
        return Response(
            {"detail": f"Order {code} declined and removed."},
            status=status.HTTP_200_OK,
        )


class MenuItemListCreateView(generics.ListCreateAPIView):
    """List or create menu items for the logged-in restaurant owner."""
    serializer_class = MenuItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        restaurant = get_object_or_404(Restaurant, owner=self.request.user)
        return MenuItem.objects.filter(restaurant=restaurant)

    def perform_create(self, serializer):
        restaurant = get_object_or_404(Restaurant, owner=self.request.user)
        serializer.save(restaurant=restaurant)


class MenuItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Update or delete a menu item owned by the logged-in restaurant owner."""
    serializer_class = MenuItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        restaurant = get_object_or_404(Restaurant, owner=self.request.user)
        return MenuItem.objects.filter(restaurant=restaurant)


class PublicRestaurantListView(generics.ListAPIView):
    """Public list of approved & active restaurants with their menu items for the storefront."""
    serializer_class = RestaurantSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return (
            Restaurant.objects.filter(is_approved=True, is_active=True)
            .prefetch_related("menu_items")
            .order_by("-created_at")
        )
