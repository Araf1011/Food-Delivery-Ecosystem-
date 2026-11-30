from decimal import Decimal

from django.conf import settings
from django.http import HttpResponseRedirect
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Order
from .serializers import OrderSerializer


def _sslcz_session():
    from sslcommerz_python.payment import SSLCSession
    return SSLCSession(
        sslc_is_sandbox=settings.SSLCOMMERZ_SANDBOX,
        sslc_store_id=settings.SSLCOMMERZ_STORE_ID,
        sslc_store_pass=settings.SSLCOMMERZ_STORE_PASS,
    )


def _sslcz_validation():
    from sslcommerz_python.payment import Validation
    return Validation(
        sslc_is_sandbox=settings.SSLCOMMERZ_SANDBOX,
        sslc_store_id=settings.SSLCOMMERZ_STORE_ID,
        sslc_store_pass=settings.SSLCOMMERZ_STORE_PASS,
    )


class PaymentInitiateView(APIView):
    """
    POST /api/orders/payment/initiate/
    Accepts the same body as order creation.
    Creates the order (payment_status=unpaid) then returns the SSLCommerz gateway URL.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = OrderSerializer(data=request.data, context={'request': request})
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        order = serializer.save()
        # Force online + unpaid until SSLCommerz confirms
        order.payment_method = Order.PaymentMethod.ONLINE
        order.payment_status = Order.PaymentStatus.UNPAID
        order.save(update_fields=['payment_method', 'payment_status', 'updated_at'])

        backend_url = settings.BACKEND_URL

        try:
            sslcz = _sslcz_session()
            sslcz.set_urls(
                success_url=f'{backend_url}/api/orders/payment/success/',
                fail_url=f'{backend_url}/api/orders/payment/fail/',
                cancel_url=f'{backend_url}/api/orders/payment/cancel/',
            )
            sslcz.set_product_integration(
                total_amount=order.total_amount,
                currency='BDT',
                product_category='Food',
                product_name='Foodly Food Order',
                num_of_item=order.items.count(),
                shipping_method='NO',
                product_profile='general',
            )
            # Override tran_id with our order code so we can look it up on callback
            sslcz.integration_data['tran_id'] = order.order_code

            sslcz.set_customer_info(
                name=request.user.get_full_name() or request.user.username,
                email=request.user.email or 'customer@foodly.com',
                address1=order.delivery_address,
                city='Dhaka',
                postcode='1000',
                country='Bangladesh',
                phone=order.phone,
            )
            response = sslcz.init_payment()
        except Exception as exc:
            order.delete()
            return Response(
                {'error': f'Payment gateway error: {exc}'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        if response.get('status') == 'SUCCESS':
            return Response({
                'gateway_url': response['GatewayPageURL'],
                'order_id': order.id,
                'order_code': order.order_code,
            })

        order.delete()
        return Response(
            {'error': response.get('failedreason', 'Could not connect to payment gateway.')},
            status=status.HTTP_502_BAD_GATEWAY,
        )


@method_decorator(csrf_exempt, name='dispatch')
class PaymentSuccessView(APIView):
    """
    POST /api/orders/payment/success/
    SSLCommerz browser-redirect after successful payment.
    Validates the transaction then redirects the browser to the frontend.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        tran_id = request.data.get('tran_id', '')
        val_id = request.data.get('val_id', '')
        frontend_url = settings.FRONTEND_URL

        if not tran_id or not val_id:
            return HttpResponseRedirect(
                f'{frontend_url}/#/payment/failed/{tran_id or "unknown"}/failed'
            )

        try:
            validation_obj = _sslcz_validation()
            result = validation_obj.validate_transaction(val_id)
        except Exception:
            return HttpResponseRedirect(f'{frontend_url}/#/payment/failed/{tran_id}/error')

        val_data = result.get('data', {})
        if (
            result.get('status') in ('VALIDATED', 'VALID')
            and isinstance(val_data, dict)
            and val_data.get('tran_id') == tran_id
        ):
            try:
                order = Order.objects.get(order_code=tran_id)
                order.payment_status = Order.PaymentStatus.PAID
                order.save(update_fields=['payment_status', 'updated_at'])
                return HttpResponseRedirect(
                    f'{frontend_url}/#/payment/success/{tran_id}/{order.total_amount}'
                )
            except Order.DoesNotExist:
                pass

        return HttpResponseRedirect(f'{frontend_url}/#/payment/failed/{tran_id}/invalid')


@method_decorator(csrf_exempt, name='dispatch')
class PaymentFailView(APIView):
    """POST /api/orders/payment/fail/"""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        tran_id = request.data.get('tran_id', '')
        frontend_url = settings.FRONTEND_URL
        Order.objects.filter(
            order_code=tran_id,
            payment_status=Order.PaymentStatus.UNPAID,
        ).delete()
        return HttpResponseRedirect(f'{frontend_url}/#/payment/failed/{tran_id}/failed')


@method_decorator(csrf_exempt, name='dispatch')
class PaymentCancelView(APIView):
    """POST /api/orders/payment/cancel/"""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        tran_id = request.data.get('tran_id', '')
        frontend_url = settings.FRONTEND_URL
        Order.objects.filter(
            order_code=tran_id,
            payment_status=Order.PaymentStatus.UNPAID,
        ).delete()
        return HttpResponseRedirect(f'{frontend_url}/#/payment/failed/{tran_id}/cancelled')
