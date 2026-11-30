import { ArrowRight, Sparkles, X } from 'lucide-react';

export default function OfferFlashCard({ onClose, onOrderNow }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-gradient-to-br from-[#181818] via-[#261616] to-[#3B1212] text-white p-7 sm:p-9 shadow-[0_24px_60px_rgba(0,0,0,0.35)] border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close offer"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-stone-300 hover:text-white transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/10 border border-white/15 px-3 py-1 rounded-full text-amber-300">
            <Sparkles className="w-3.5 h-3.5" />
            Limited-Time Offer
          </span>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            Free Delivery on Orders Over $25
          </h2>

          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
            Order from your favorite Foodly kitchens with zero delivery fees.
            Available for both <strong className="text-white">Cash on Delivery</strong>{' '}
            and <strong className="text-white">Online Payment</strong>.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={onOrderNow}
              className="inline-flex items-center justify-center gap-2 bg-[#DF1111] hover:bg-[#C50E0E] text-white text-sm font-semibold px-6 py-3 rounded-xl shadow-md transition cursor-pointer"
            >
              <span>Order Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-white/10 hover:bg-white/20 text-white text-sm font-medium px-5 py-3 rounded-xl border border-white/15 transition cursor-pointer"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
