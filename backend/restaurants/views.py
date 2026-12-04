from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.db.models import Avg
from .models import Restaurant, MenuItem, RestaurantReview
from .serializers import (
    RestaurantOwnerRegistrationSerializer,
    RestaurantSerializer,
    MenuItemSerializer,
    RestaurantReviewSerializer,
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
    """Restaurant marks order ready for pickup (notifies rider only; customer sees On Rider once rider picks up)."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        order = _get_restaurant_order(request.user, pk)
        if order is None:
            return Response({"detail": "Restaurant access required."}, status=status.HTTP_403_FORBIDDEN)
        order.ready_for_pickup = True
        order.save(update_fields=["ready_for_pickup", "updated_at"])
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


class RestaurantReviewListCreateView(APIView):
    """
    GET /api/restaurants/reviews/?restaurant_name=...  -> public latest 3 reviews + average
    POST /api/restaurants/reviews/                      -> authenticated customer rates a delivered order
    """

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get(self, request):
        restaurant_name = (request.query_params.get("restaurant_name") or "").strip()
        if not restaurant_name:
            return Response(
                {"average_rating": None, "total_reviews": 0, "reviews": []},
                status=status.HTTP_200_OK,
            )

        qs = RestaurantReview.objects.filter(
            restaurant_name__iexact=restaurant_name
        ).select_related("customer")
        stats = qs.aggregate(avg=Avg("rating"))
        total_reviews = qs.count()
        latest_three = qs[:3]

        return Response(
            {
                "average_rating": round(float(stats["avg"]), 1) if stats["avg"] is not None else None,
                "total_reviews": total_reviews,
                "reviews": RestaurantReviewSerializer(latest_three, many=True).data,
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        order_id = request.data.get("order_id")
        rating_raw = request.data.get("rating")
        comment = (request.data.get("comment") or "").strip()
        restaurant_tags = request.data.get("restaurant_tags") or []
        rider_rating_raw = request.data.get("rider_rating")
        rider_comment = (request.data.get("rider_comment") or "").strip()
        rider_tags = request.data.get("rider_tags") or []

        try:
            rating = int(rating_raw)
        except (TypeError, ValueError):
            return Response(
                {"detail": "Restaurant rating must be an integer between 1 and 5."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if rating < 1 or rating > 5:
            return Response(
                {"detail": "Restaurant rating must be between 1 and 5."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        rider_rating = None
        if rider_rating_raw is not None and rider_rating_raw != "":
            try:
                rider_rating = int(rider_rating_raw)
            except (TypeError, ValueError):
                return Response(
                    {"detail": "Rider rating must be an integer between 1 and 5."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if rider_rating < 1 or rider_rating > 5:
                return Response(
                    {"detail": "Rider rating must be between 1 and 5."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        if not isinstance(restaurant_tags, list):
            restaurant_tags = []
        if not isinstance(rider_tags, list):
            rider_tags = []

        order = get_object_or_404(Order, pk=order_id, customer=request.user)
        if order.status != Order.Status.DELIVERED:
            return Response(
                {"detail": "You can only review an order after it has been delivered."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if RestaurantReview.objects.filter(order=order).exists():
            return Response(
                {"detail": "You have already reviewed this order."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        restaurant = Restaurant.objects.filter(name__iexact=order.restaurant_name).first()
        review = RestaurantReview.objects.create(
            restaurant=restaurant,
            restaurant_name=order.restaurant_name,
            order=order,
            customer=request.user,
            rating=rating,
            restaurant_tags=[str(t) for t in restaurant_tags[:6]],
            comment=comment,
            rider=order.rider,
            rider_rating=rider_rating,
            rider_tags=[str(t) for t in rider_tags[:6]],
            rider_comment=rider_comment,
        )
        return Response(
            RestaurantReviewSerializer(review).data,
            status=status.HTTP_201_CREATED,
        )
