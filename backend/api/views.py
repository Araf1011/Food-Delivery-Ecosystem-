# from django.shortcuts import render
# from rest_framework import mixins, generics
# from .models import sample
# from .serializer import sampleSerializer

# # Create your views here.

# class home(generics.ListCreateAPIView):
#     queryset = sample.objects.all()
#     serializer_class = sampleSerializer

from django.http import JsonResponse

def home(request):
    data = {
        'message': 'Welcome to the Food Delivery Ecosystem API!',
        'status': 'success'
    }
    return JsonResponse(data)