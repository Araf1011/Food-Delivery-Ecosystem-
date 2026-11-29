from django.urls import path
from .views import CustomerRegistrationView, FoodlyLoginView



urlpatterns = [
    path("register/", CustomerRegistrationView.as_view(), name="customer-register"),
    path("login/", FoodlyLoginView.as_view(), name="login"),
]