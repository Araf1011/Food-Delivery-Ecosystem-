from django.urls import path
from .views import OrderCancelOrDeclineView, OrderConfirmView, OrderListCreateView

urlpatterns = [
    path("", OrderListCreateView.as_view(), name="order-list-create"),
    path("<int:pk>/confirm/", OrderConfirmView.as_view(), name="order-confirm"),
    path("<int:pk>/cancel/", OrderCancelOrDeclineView.as_view(), name="order-cancel"),
    path("<int:pk>/decline/", OrderCancelOrDeclineView.as_view(), name="order-decline"),
]
