from django.urls import path
from .views import (
    RestaurantOwnerRegisterView,
    MyRestaurantView,
    RestaurantOrdersView,
    RestaurantConfirmOrderView,
    RestaurantPrepareOrderView,
    RestaurantReadyOrderView,
    RestaurantDeclineOrderView,
    MenuItemListCreateView,
    MenuItemDetailView,
    PublicRestaurantListView,
    RestaurantReviewListCreateView,
)

urlpatterns = [
    path("public/", PublicRestaurantListView.as_view(), name="public-restaurants"),
    path("reviews/", RestaurantReviewListCreateView.as_view(), name="restaurant-reviews"),
    path("register/", RestaurantOwnerRegisterView.as_view(), name="restaurant-register"),
    path("me/", MyRestaurantView.as_view(), name="my-restaurant"),
    path("orders/", RestaurantOrdersView.as_view(), name="restaurant-orders"),
    path("orders/<int:pk>/confirm/", RestaurantConfirmOrderView.as_view(), name="restaurant-confirm-order"),
    path("orders/<int:pk>/prepare/", RestaurantPrepareOrderView.as_view(), name="restaurant-prepare-order"),
    path("orders/<int:pk>/ready/", RestaurantReadyOrderView.as_view(), name="restaurant-ready-order"),
    path("orders/<int:pk>/decline/", RestaurantDeclineOrderView.as_view(), name="restaurant-decline-order"),
    path("menu/", MenuItemListCreateView.as_view(), name="restaurant-menu-list"),
    path("menu/<int:pk>/", MenuItemDetailView.as_view(), name="restaurant-menu-detail"),
]
