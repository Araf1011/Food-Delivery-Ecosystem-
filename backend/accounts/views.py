from django.shortcuts import render
from rest_framework import generics
from .serializers import CustomerRegistrationSerializer, FoodlyTokenObtainPairSerializer
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView

class CustomerRegistrationView(generics.CreateAPIView):
    serializer_class = CustomerRegistrationSerializer
    permission_classes = [AllowAny]

class FoodlyLoginView(TokenObtainPairView):
    serializer_class = FoodlyTokenObtainPairSerializer
