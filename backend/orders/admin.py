from django.contrib import admin
from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("dish_id", "dish_name", "quantity", "unit_price")


@admin.action(description="Confirm selected orders (Confirmed -> Preparing Your Order)")
def confirm_orders(modeladmin, request, queryset):
    queryset.update(status=Order.Status.CONFIRMED)


@admin.action(description="Mark selected orders as On Rider")
def mark_on_rider(modeladmin, request, queryset):
    queryset.update(status=Order.Status.OUT_FOR_DELIVERY)


@admin.action(description="Mark selected orders as Delivered (marks COD as Paid)")
def mark_delivered(modeladmin, request, queryset):
    queryset.update(status=Order.Status.DELIVERED, payment_status=Order.PaymentStatus.PAID)


@admin.action(description="Mark selected orders as Paid")
def mark_paid(modeladmin, request, queryset):
    queryset.update(payment_status=Order.PaymentStatus.PAID)


@admin.action(description="Decline & remove selected orders from database")
def decline_and_delete_orders(modeladmin, request, queryset):
    queryset.delete()


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "order_code",
        "customer",
        "restaurant_name",
        "status",
        "payment_method",
        "payment_status",
        "total_amount",
        "created_at",
    )
    list_filter = ("status", "payment_method", "payment_status", "created_at")
    search_fields = ("order_code", "phone", "delivery_address", "customer__username")
    inlines = [OrderItemInline]
    actions = [confirm_orders, mark_on_rider, mark_delivered, mark_paid, decline_and_delete_orders]
