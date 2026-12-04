from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Order
from .serializers import OrderSerializer


class OrderListCreateView(generics.ListCreateAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.prefetch_related("items").filter(customer=self.request.user)


class OrderConfirmView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        order = get_object_or_404(Order, pk=pk)
        order.status = Order.Status.CONFIRMED
        order.save(update_fields=["status", "updated_at"])
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)


class OrderCancelOrDeclineView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        order = get_object_or_404(Order, pk=pk)
        if order.customer_id != request.user.id and not request.user.is_staff:
            return Response(
                {"detail": "You can only cancel your own order."},
                status=status.HTTP_403_FORBIDDEN,
            )
        order_code = order.order_code
        order.delete()
        return Response(
            {"detail": f"Order {order_code} was cancelled/declined and removed from database."},
            status=status.HTTP_200_OK,
        )

    def post(self, request, pk):
        return self.delete(request, pk)
