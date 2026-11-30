import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

const FREE_DELIVERY_THRESHOLD = 25;

export default function CartDrawer({
  cartItems,
  onClose,
  onUpdateQty,
  onClearCart,
  onProceedToCheckout,
  onExploreMenu,
}) {
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 2.0;
  const total = subtotal + deliveryFee;

  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-6 py-4 bg-[#FFFDF8] border-b border-stone-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-50 text-[#DF1111] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#111111]">
                Your Order ({cartCount})
              </h3>
              {cartItems[0]?.restaurantName && (
                <p className="text-[11px] text-stone-500">
                  From {cartItems[0].restaurantName}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-semibold text-stone-400 hover:text-[#DF1111] px-2 py-1 rounded-md transition cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="p-1.5 rounded-full hover:bg-stone-100 text-stone-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Free Delivery Progress Banner */}
        {cartItems.length > 0 && (
          <div className="px-6 py-3 bg-stone-50 border-b border-stone-200/70 space-y-2">
            <div className="flex items-center justify-between text-xs">
              {remainingForFree > 0 ? (
                <span className="text-stone-600">
                  Add{' '}
                  <strong className="text-[#DF1111]">
                    ${remainingForFree.toFixed(2)}
                  </strong>{' '}
                  more for <strong>Free Delivery</strong>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  You unlocked Free Delivery!
                </span>
              )}
              <span className="text-[11px] font-semibold text-stone-400">
                ${subtotal.toFixed(2)} / ${FREE_DELIVERY_THRESHOLD}
              </span>
            </div>
            <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  remainingForFree === 0 ? 'bg-emerald-500' : 'bg-[#DF1111]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center text-stone-400">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div>
                <p className="text-base font-bold text-[#111111]">
                  Your bag is empty
                </p>
                <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-xs">
                  Explore our restaurants and add your favorite hot meals to get
                  started.
                </p>
              </div>
              <button
                type="button"
                onClick={onExploreMenu}
                className="inline-flex items-center gap-1.5 bg-[#DF1111] hover:bg-[#C50E0E] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                <span>Browse Menu</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {cartItems.map((item) => (
                <li
                  key={item.id}
                  className="py-4 flex items-center gap-3.5"
                >
                  {/* Thumbnail */}
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover bg-stone-100 shrink-0 border border-stone-200/70"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                  )}

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#111111] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">
                      ${item.price.toFixed(2)} each &middot;{' '}
                      <strong className="text-stone-800">
                        ${(item.price * item.qty).toFixed(2)}
                      </strong>
                    </p>

                    <div className="flex items-center gap-3 mt-2">
                      <div className="inline-flex items-center gap-1.5 bg-stone-100 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.qty - 1)}
                          aria-label="Decrease quantity"
                          className="w-6 h-6 rounded-md bg-white hover:bg-stone-50 flex items-center justify-center text-stone-700 shadow-2xs cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold min-w-[18px] text-center">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.qty + 1)}
                          aria-label="Increase quantity"
                          className="w-6 h-6 rounded-md bg-[#DF1111] hover:bg-[#C50E0E] flex items-center justify-center text-white cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 0)}
                        title="Remove item"
                        aria-label={`Remove ${item.name}`}
                        className="p-1 text-stone-400 hover:text-[#DF1111] transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {cartItems.length > 0 && (
          <div className="p-6 bg-[#FFFDF8] border-t border-stone-200 space-y-3">
            <div className="space-y-1.5 text-xs sm:text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Delivery Fee</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-600 font-semibold">Free</span>
                  ) : (
                    `$${deliveryFee.toFixed(2)}`
                  )}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#111111] pt-2 border-t border-stone-200">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#DF1111] hover:bg-[#C50E0E] text-white text-sm font-semibold py-3.5 rounded-xl shadow-[0_4px_14px_rgba(223,17,17,0.25)] transition cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
