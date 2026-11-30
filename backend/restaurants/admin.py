from django.contrib import admin
from .models import Restaurant, MenuItem


class MenuItemInline(admin.TabularInline):
    model = MenuItem
    extra = 1
    fields = ["name", "category", "price", "is_available", "description"]


@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ["name", "owner", "cuisine", "is_active", "is_approved", "created_at"]
    list_filter = ["is_active", "is_approved"]
    search_fields = ["name", "owner__username"]
    list_editable = ["is_active", "is_approved"]
    inlines = [MenuItemInline]
    actions = ["approve_restaurants", "deactivate_restaurants"]

    @admin.action(description="✅ Approve selected restaurants")
    def approve_restaurants(self, request, queryset):
        queryset.update(is_approved=True, is_active=True)
        self.message_user(request, f"{queryset.count()} restaurant(s) approved.")

    @admin.action(description="🚫 Deactivate selected restaurants")
    def deactivate_restaurants(self, request, queryset):
        queryset.update(is_active=False)
        self.message_user(request, f"{queryset.count()} restaurant(s) deactivated.")


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ["name", "restaurant", "category", "price", "is_available"]
    list_filter = ["restaurant", "category", "is_available"]
    search_fields = ["name", "restaurant__name"]
    list_editable = ["price", "is_available"]
