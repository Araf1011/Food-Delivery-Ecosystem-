import { CheckCircle, XCircle, Home, RefreshCw } from 'lucide-react';

export default function PaymentResultPage({ success, orderCode, amount, reason, onBackHome }) {
  return (
    <section className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-[0_8px_32px_rgba(0,0,0,0.06)] max-w-md w-full p-10 text-center space-y-6">

        {success ? (
          <>
            {/* Success icon */}
            <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle className="w-11 h-11 text-emerald-500" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                Payment Successful
              </span>
              <h2 className="text-2xl font-extrabold text-[#111111] mt-3">
                Order Confirmed! 🎉
              </h2>
              <p className="text-sm text-stone-500 mt-2 leading-relaxed">
                Your payment was processed successfully. The restaurant has received your order
                and will start preparing it shortly.
              </p>
            </div>

            {/* Order details */}
            <div className="bg-stone-50 rounded-xl border border-stone-200/80 p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Order Code</span>
                <span className="font-bold text-[#111111]">{orderCode}</span>
              </div>
              {amount && (
                <div className="flex justify-between pt-2 border-t border-stone-200">
                  <span className="text-stone-600 font-medium">Amount Paid</span>
                  <span className="font-extrabold text-emerald-600">৳{Number(amount).toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* SSLCommerz badge */}
            <p className="text-xs text-stone-400">
              Secured by <span className="font-semibold text-stone-600">SSLCommerz</span> · Payment ID: {orderCode}
            </p>

            <button
              type="button"
              onClick={onBackHome}
              className="w-full bg-[#DF1111] hover:bg-[#C50E0E] text-white font-semibold py-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              Back to Home
            </button>
          </>
        ) : (
          <>
            {/* Failed icon */}
            <div className="w-20 h-20 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mx-auto">
              <XCircle className="w-11 h-11 text-[#DF1111]" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-red-700 bg-red-50 px-3 py-1 rounded-full">
                {reason === 'cancelled' ? 'Payment Cancelled' : 'Payment Failed'}
              </span>
              <h2 className="text-2xl font-extrabold text-[#111111] mt-3">
                {reason === 'cancelled' ? 'Order Cancelled' : 'Payment Unsuccessful'}
              </h2>
              <p className="text-sm text-stone-500 mt-2 leading-relaxed">
                {reason === 'cancelled'
                  ? 'You cancelled the payment. No charge was made and your order has been removed.'
                  : 'Your payment could not be processed. No charge was made. Please try again.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onBackHome}
                className="flex-1 bg-[#DF1111] hover:bg-[#C50E0E] text-white font-semibold py-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                Back to Home
              </button>
              <button
                type="button"
                onClick={onBackHome}
                className="flex-1 bg-white border border-stone-200 hover:border-stone-300 text-stone-700 font-semibold py-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
