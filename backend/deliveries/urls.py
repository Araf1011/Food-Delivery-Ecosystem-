from django.urls import path
from .views import (
    RiderAcceptOrderView,
    RiderArrivedView,
    RiderDeliverOrderView,
    RiderOrdersView,
    RiderPickupOrderView,
    RiderRegisterView,
)

urlpatterns = [
    path("register/", RiderRegisterView.as_view(), name="rider-register"),
    path("orders/", RiderOrdersView.as_view(), name="rider-orders"),
    path("orders/<int:pk>/accept/", RiderAcceptOrderView.as_view(), name="rider-accept-order"),
    path("orders/<int:pk>/arrived/", RiderArrivedView.as_view(), name="rider-arrived-order"),
    path("orders/<int:pk>/pickup/", RiderPickupOrderView.as_view(), name="rider-pickup-order"),
    path("orders/<int:pk>/deliver/", RiderDeliverOrderView.as_view(), name="rider-deliver-order"),
]
