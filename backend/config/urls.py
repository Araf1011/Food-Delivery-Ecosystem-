from django.contrib import admin
from django.urls import path,include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)



urlpatterns = [
    path("admin/", admin.site.urls),

    path('api/accounts/', include('accounts.urls')),
    path('api/accounts/token/refresh/', TokenRefreshView.as_view()),
    path('api/orders/', include('orders.urls')),
    path('api/restaurants/', include('restaurants.urls')),
    path('api/deliveries/', include('deliveries.urls')),

]
