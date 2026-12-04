import { useState } from 'react';
import {
  ArrowRight,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { getPromoDiscount } from '../utils/promo';

const FREE_DELIVERY_THRESHOLD = 25;

export default function CartDrawer({
  user,
  cartItems,
  promoCode = '',
  onApplyPromo,
  onClose,
  onUpdateQty,
  onClearCart,
  onProceedToCheckout,
  onExploreMenu,
}) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoError, setPromoError] = useState('');

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 2.0;
  const promo = getPromoDiscount(promoCode, subtotal);
  const total = Math.max(0, subtotal - promo.discount + deliveryFee);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const check = getPromoDiscount(promoInput, subtotal);
    if (!check.valid) {
      setPromoError('Invalid code. Try FOODLY20 or WELCOME10.');
      return;
    }
    setPromoError('');
    onApplyPromo?.(check.code);
  };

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
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-100 text-[#DF1111] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-[#111111]">
                  Your Bag
                </h3>
                {cartCount > 0 && (
                  <span className="text-[11px] font-bold bg-[#DF1111] text-white px-2 py-0.5 rounded-full">
                    {cartCount} {cartCount === 1 ? 'item' : 'items'}
                  </span>
                )}
              </div>
              {cartItems[0]?.restaurantName && (
                <p className="text-[11px] text-stone-500 flex items-center gap-1 mt-0.5">
                  <Store className="w-3 h-3 text-stone-400" />
                  <span>{cartItems[0].restaurantName}</span>
                  <span className="text-stone-300">&bull;</span>
                  <Clock className="w-3 h-3 text-stone-400" />
                  <span>20–30 min</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {cartItems.length > 0 && (
              confirmClear ? (
                <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded-lg px-2 py-1">
                  <span className="text-[11px] font-semibold text-red-700 mr-0.5">
                    Clear?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearCart();
                      setConfirmClear(false);
                    }}
                    className="text-[11px] font-bold text-white bg-[#DF1111] hover:bg-[#C50E0E] px-2 py-0.5 rounded cursor-pointer"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="text-[11px] font-semibold text-stone-600 hover:text-stone-900 px-1.5 py-0.5 rounded cursor-pointer"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="text-xs font-semibold text-stone-400 hover:text-[#DF1111] px-2 py-1 rounded-md transition cursor-pointer"
                >
                  Clear
                </button>
              )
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
                    ৳{remainingForFree.toFixed(2)}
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
                ৳{subtotal.toFixed(2)} / ৳{FREE_DELIVERY_THRESHOLD}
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
            <div className="space-y-3">
              <ul className="space-y-2.5">
                {cartItems.map((item) => (
                  <li
                    key={item.id}
                    className="p-3 rounded-xl border border-stone-200/80 bg-white hover:border-stone-300/90 transition flex items-center gap-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
                  >
                    {/* Thumbnail */}
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-15 h-15 rounded-xl object-cover bg-stone-100 shrink-0 border border-stone-200/70"
                      />
                    ) : (
                      <div className="w-15 h-15 rounded-xl bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                    )}

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-[#111111] truncate">
                          {item.name}
                        </p>
                        <span className="text-sm font-extrabold text-[#111111] shrink-0">
                          ৳{(item.price * item.qty).toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">
                        ৳{item.price.toFixed(2)} each
                      </p>

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center gap-1.5 bg-stone-100 rounded-lg p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.qty - 1)}
                            aria-label="Decrease quantity"
                            className="w-6 h-6 rounded-md bg-white hover:bg-stone-50 flex items-center justify-center text-stone-700 shadow-2xs cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold min-w-[20px] text-center">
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
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-400 hover:text-[#DF1111] transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={onExploreMenu}
                className="w-full py-2.5 rounded-xl border border-dashed border-stone-300 hover:border-[#DF1111] text-xs font-semibold text-stone-600 hover:text-[#DF1111] transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add more items</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {cartItems.length > 0 && (
          <div className="p-6 bg-[#FFFDF8] border-t border-stone-200 space-y-3">
            {/* Promo Code Input */}
            <form onSubmit={handleApplyPromo} className="space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="relative flex-1 flex items-center">
                  <Tag className="w-3.5 h-3.5 text-stone-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      setPromoError('');
                    }}
                    placeholder="Promo code (e.g. FOODLY20)"
                    className="w-full bg-white border border-stone-200 rounded-lg pl-8 pr-3 py-2 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-stone-400"
                  />
                </div>
                {promo.valid ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPromoInput('');
                      setPromoError('');
                      onApplyPromo?.('');
                    }}
                    className="px-3 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-700 cursor-pointer"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-[#111111] hover:bg-stone-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    Apply
                  </button>
                )}
              </div>
              {promoError && (
                <p className="text-[11px] font-medium text-[#DF1111]">{promoError}</p>
              )}
              {promo.valid && (
                <p className="text-[11px] font-semibold text-emerald-700">
                  Promo {promo.code} applied ({promo.label})!
                </p>
              )}
            </form>

            <div className="space-y-1.5 text-xs sm:text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>৳{subtotal.toFixed(2)}</span>
              </div>
              {promo.valid && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount ({promo.code})</span>
                  <span>-৳{promo.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-600">
                <span>Delivery Fee</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-600 font-semibold">Free</span>
                  ) : (
                    `৳${deliveryFee.toFixed(2)}`
                  )}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#111111] pt-2 border-t border-stone-200">
                <span>Total</span>
                <span>৳{total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#DF1111] hover:bg-[#C50E0E] text-white text-sm font-semibold py-3.5 rounded-xl shadow-[0_4px_14px_rgba(223,17,17,0.25)] transition cursor-pointer"
            >
              <span>
                {user
                  ? `Proceed to Checkout • ৳${total.toFixed(2)}`
                  : `Sign In to Checkout • ৳${total.toFixed(2)}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
