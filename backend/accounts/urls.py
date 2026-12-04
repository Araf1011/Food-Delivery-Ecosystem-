from django.urls import path
from .views import (
    CustomerRegistrationView,
    FoodlyLoginView,
    GoogleLoginView,
    PasswordResetConfirmView,
    PasswordResetRequestView,
)


urlpatterns = [
    path("register/", CustomerRegistrationView.as_view(), name="customer-register"),
    path("login/", FoodlyLoginView.as_view(), name="login"),
    path("google/", GoogleLoginView.as_view(), name="google-login"),
    path("password-reset/", PasswordResetRequestView.as_view(), name="password-reset"),
    path(
        "password-reset/confirm/",
        PasswordResetConfirmView.as_view(),
        name="password-reset-confirm",
    ),
]