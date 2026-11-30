from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Order
from .serializers import OrderSerializer


class OrderListCreateView(generics.ListCreateAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        user = self.request.user
        if user and user.is_authenticated:
            return Order.objects.prefetch_related("items").filter(customer=user)
        return Order.objects.none()


class OrderConfirmView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, pk):
        order = get_object_or_404(Order, pk=pk)
        order.status = Order.Status.CONFIRMED
        order.save(update_fields=["status", "updated_at"])
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)


class OrderCancelOrDeclineView(APIView):
    permission_classes = [permissions.AllowAny]

    def delete(self, request, pk):
        order = get_object_or_404(Order, pk=pk)
        order_code = order.order_code
        order.delete()
        return Response(
            {"detail": f"Order {order_code} was cancelled/declined and removed from database."},
            status=status.HTTP_200_OK,
        )

    def post(self, request, pk):
        return self.delete(request, pk)
