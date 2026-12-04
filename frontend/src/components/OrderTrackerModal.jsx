import { useEffect } from 'react';
import {
  Banknote,
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  CreditCard,
  MapPin,
  Package,
  RefreshCw,
  Store,
  X,
} from 'lucide-react';

const STEPS = [
  { key: 'placed', label: 'Order Placed', icon: Clock },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'preparing', label: 'Preparing Your Order', icon: ChefHat },
  { key: 'rider', label: 'On Rider', icon: Bike },
  { key: 'delivered', label: 'Delivered', icon: Package },
];

function getStepState(rawStatus) {
  switch (rawStatus) {
    case 'confirmed':
      // Once confirmed, automatically show Confirmed + Preparing Your Order as active
      return {
        completedIndex: 1,
        activeIndex: 2,
        badge: 'Confirmed • Preparing Your Order',
      };
    case 'preparing':
      return {
        completedIndex: 1,
        activeIndex: 2,
        badge: 'Preparing Your Order',
      };
    case 'out_for_delivery':
      return {
        completedIndex: 2,
        activeIndex: 3,
        badge: 'On Rider',
      };
    case 'delivered':
      return {
        completedIndex: 4,
        activeIndex: 4,
        badge: 'Delivered',
      };
    case 'pending_confirmation':
    default:
      return {
        completedIndex: 0,
        activeIndex: 0,
        badge: 'Waiting for Restaurant',
      };
  }
}

export default function OrderTrackerModal({
  orders,
  user,
  refreshing,
  onRefresh,
  onClose,
}) {
  const hasActiveOrders = orders.some((o) => o.rawStatus !== 'delivered');

  useEffect(() => {
    if (!user || !hasActiveOrders || !onRefresh) return;
    const id = setInterval(() => {
      onRefresh();
    }, 10000);
    return () => clearInterval(id);
  }, [user, hasActiveOrders, onRefresh]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200/90 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#FFFDF8] border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-50 text-[#DF1111] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#111111] flex items-center gap-2">
                <span>Live Order Tracking</span>
                {user && hasActiveOrders && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Auto-updating
                  </span>
                )}
              </h2>
              <p className="text-xs text-stone-500">
                Real-time progress from kitchen to your doorstep
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                title="Refresh status"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 hover:text-[#DF1111] bg-white border border-stone-200 hover:border-red-200 px-3 py-1.5 rounded-lg transition cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    refreshing ? 'animate-spin text-[#DF1111]' : ''
                  }`}
                />
                <span>Refresh</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close tracker"
              className="p-1.5 rounded-full hover:bg-stone-100 text-stone-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto space-y-4">
          {orders.filter((o) => o.rawStatus !== 'delivered').length === 0 ? (
            <div className="text-center py-10 space-y-2">
              <Package className="w-10 h-10 text-stone-300 mx-auto" />
              <p className="text-sm font-semibold text-stone-700">
                No active orders right now
              </p>
              <p className="text-xs text-stone-500">
                Completed orders are saved in your Profile Order History.
              </p>
            </div>
          ) : (
            orders
              .filter((o) => o.rawStatus !== 'delivered')
              .map((order) => {
            const state = getStepState(order.rawStatus);
            return (
              <div
                key={order.id}
                className="bg-[#FAFAFA] border border-stone-200/80 rounded-2xl p-4 sm:p-5 space-y-5"
              >
                {/* Order Top Row */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm sm:text-base font-extrabold text-[#111111]">
                        #{order.id}
                      </span>
                      <span className="text-xs text-stone-400">&middot;</span>
                      <span className="text-xs font-bold text-stone-800">
                        ৳{Number(order.total).toFixed(2)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          order.paymentStatus === 'paid'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {order.paymentMethod === 'online' ? (
                          <CreditCard className="w-3 h-3" />
                        ) : (
                          <Banknote className="w-3 h-3" />
                        )}
                        {order.paymentMethod === 'online'
                          ? 'Paid Online'
                          : order.paymentStatus === 'paid'
                          ? 'COD • Paid'
                          : 'COD'}
                      </span>
                      {order.estimatedPrepMinutes && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                          <Clock className="w-3 h-3 text-stone-500" />
                          Est. {order.estimatedPrepMinutes}m
                        </span>
                      )}
                    </div>
                    {order.restaurantName && (
                      <p className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span>{order.restaurantName}</span>
                      </p>
                    )}
                    <p className="text-xs text-stone-500">
                      {order.itemsSummary}
                    </p>
                    {order.address && (
                      <p className="text-[11px] text-stone-500 flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#DF1111] shrink-0 mt-0.5" />
                        <span>{order.address}</span>
                      </p>
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${
                      order.rawStatus === 'delivered'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : order.rawStatus === 'pending_confirmation'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-red-50 text-[#DF1111] border border-red-200'
                    }`}
                  >
                    {order.rawStatus !== 'delivered' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping" />
                    )}
                    {state.badge}
                  </span>
                </div>

                {order.riderUsername && order.rawStatus !== 'delivered' && (
                  <div className="rounded-xl bg-stone-100 border border-stone-200/90 px-3.5 py-2 text-xs font-semibold text-stone-800 flex items-center gap-2">
                    <Bike className="w-4 h-4 text-[#DF1111] shrink-0" />
                    <span>
                      Your today&apos;s rider is <strong className="text-[#111111]">{order.riderUsername}</strong>
                    </span>
                  </div>
                )}

                {order.riderArrivedAtRestaurant && order.rawStatus !== 'delivered' && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200/90 px-3.5 py-2 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                    <Bike className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      Note: Rider{order.riderUsername ? ` (${order.riderUsername})` : ''} has arrived at the restaurant for your pickup.
                    </span>
                  </div>
                )}

                {/* 5-Step Connected Dotted Progress Bar */}
                <div className="flex items-start justify-between pt-1">
                  {STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    const isDone = idx <= state.completedIndex;
                    const isActive =
                      idx === state.activeIndex &&
                      order.rawStatus !== 'delivered';
                    const isConnectorLit = idx < state.activeIndex;
                    const isConnectorAnimating =
                      idx === state.activeIndex - 1 &&
                      order.rawStatus !== 'delivered';

                    return (
                      <div
                        key={step.key}
                        className="flex-1 flex flex-col items-center relative"
                      >
                        {/* Dotted Connector Line to Next Step */}
                        {idx < STEPS.length - 1 && (
                          <div
                            className={`absolute top-4 sm:top-[18px] left-1/2 w-full border-t-[3px] border-dotted transition-colors duration-500 ${
                              isConnectorLit
                                ? isConnectorAnimating
                                  ? 'border-[#DF1111] animate-pulse'
                                  : 'border-emerald-500'
                                : 'border-stone-300'
                            }`}
                          />
                        )}

                        {/* Step Circle */}
                        <div className="relative z-10 flex items-center justify-center">
                          {isActive && (
                            <span className="absolute inset-0 rounded-full bg-[#DF1111]/30 animate-ping" />
                          )}
                          <div
                            className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                              isDone
                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                : isActive
                                ? 'bg-[#DF1111] border-[#DF1111] text-white scale-110 shadow-[0_4px_12px_rgba(223,17,17,0.35)]'
                                : 'bg-white border-stone-200 text-stone-400'
                            }`}
                          >
                            <Icon
                              className={`w-4 h-4 ${
                                isActive ? 'animate-pulse' : ''
                              }`}
                            />
                          </div>
                        </div>

                        {/* Step Label */}
                        <span
                          className={`mt-2 text-[10px] sm:text-[11px] leading-tight text-center px-0.5 transition-colors ${
                            isDone || isActive
                              ? 'text-stone-900 font-semibold'
                              : 'text-stone-400 font-medium'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
          )}
        </div>
      </div>
    </div>
  );
}
