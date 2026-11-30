from django.urls import path
from .views import OrderCancelOrDeclineView, OrderConfirmView, OrderListCreateView
from .payment_views import (
    PaymentInitiateView,
    PaymentSuccessView,
    PaymentFailView,
    PaymentCancelView,
)

urlpatterns = [
    path("", OrderListCreateView.as_view(), name="order-list-create"),
    path("<int:pk>/confirm/", OrderConfirmView.as_view(), name="order-confirm"),
    path("<int:pk>/cancel/", OrderCancelOrDeclineView.as_view(), name="order-cancel"),
    path("<int:pk>/decline/", OrderCancelOrDeclineView.as_view(), name="order-decline"),
    # SSLCommerz payment
    path("payment/initiate/", PaymentInitiateView.as_view(), name="payment-initiate"),
    path("payment/success/", PaymentSuccessView.as_view(), name="payment-success"),
    path("payment/fail/", PaymentFailView.as_view(), name="payment-fail"),
    path("payment/cancel/", PaymentCancelView.as_view(), name="payment-cancel"),
]
