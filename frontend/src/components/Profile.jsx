import { useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Edit3,
  Mail,
  MapPin,
  Maximize2,
  Minimize2,
  Package,
  Phone,
  Save,
  ShoppingBag,
  Star,
  User,
  X,
} from 'lucide-react';
import ReviewOrderModal from './ReviewOrderModal';

export default function Profile({
  mode, // 'minimized' | 'expanded'
  user,
  orders,
  defaultAddress,
  onExpand,
  onMinimize,
  onClose,
  onUpdateUser,
  onSignOut,
  onCancelOrder,
  onOrderReviewed,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [reviewOrder, setReviewOrder] = useState(null);

  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '+880 1711-000000',
    address: user?.address || defaultAddress || 'Chattogram, Bangladesh',
  });

  if (!user) return null;

  const displayName =
    [form.first_name, form.last_name].filter(Boolean).join(' ') ||
    form.username ||
    'Foodly User';

  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const totalOrders = orders.length;
  const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
  const totalSpent = orders
    .filter(
      (o) =>
        o.paymentStatus === 'paid' ||
        o.paymentMethod === 'online'
    )
    .reduce((sum, o) => sum + Number(o.total || 0), 0)
    .toFixed(2);

  const handleSave = (e) => {
    e.preventDefault();
    const updated = { ...user, ...form };
    onUpdateUser?.(updated);
    setIsEditing(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  /* -------------------- MINIMIZED WINDOW -------------------- */
  if (mode === 'minimized') {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[1px]"
        onClick={onClose}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-[76px] flex justify-end">
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-stone-200/90 shadow-[0_20px_50px_rgba(0,0,0,0.14)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
          {/* Window Top Bar */}
          <div className="px-4 py-3 bg-[#FFFDF8] border-b border-stone-200/80 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Profile
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onExpand}
                title="Expand to full page"
                aria-label="Expand profile to full page"
                className="p-1.5 rounded-lg text-stone-500 hover:text-[#DF1111] hover:bg-red-50 transition cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                title="Close"
                aria-label="Close profile window"
                className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* User Summary */}
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-[#DF1111] text-white font-bold text-base flex items-center justify-center shrink-0 shadow-xs">
                {initials}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-[#111111] truncate">
                  {displayName}
                </h3>
                <p className="text-xs text-stone-500 truncate">
                  @{form.username} &middot; {form.email}
                </p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-2 bg-stone-50 border border-stone-200/70 rounded-xl p-3 text-center">
              <div>
                <p className="text-base font-extrabold text-[#111111]">
                  {totalOrders}
                </p>
                <p className="text-[11px] text-stone-500">Orders</p>
              </div>
              <div className="border-x border-stone-200">
                <p className="text-base font-extrabold text-emerald-600">
                  {deliveredCount}
                </p>
                <p className="text-[11px] text-stone-500">Delivered</p>
              </div>
              <div>
                <p className="text-base font-extrabold text-[#DF1111]">
                  ৳{totalSpent}
                </p>
                <p className="text-[11px] text-stone-500">Spent</p>
              </div>
            </div>

            {/* Quick Info */}
            <div className="space-y-2 text-xs text-stone-600">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                <span className="truncate">{form.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                <span className="truncate">{form.address}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={onExpand}
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#DF1111] hover:bg-[#C50E0E] text-white text-xs font-semibold py-2.5 rounded-xl transition cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Expand Full Profile</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="px-3.5 py-2.5 rounded-xl border border-stone-200 hover:border-red-200 hover:bg-red-50 text-xs font-semibold text-stone-700 hover:text-[#DF1111] transition cursor-pointer"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>
    );
  }

  /* -------------------- EXPANDED FULL-PAGE VIEW -------------------- */
  return (
    <section className="min-h-[calc(100vh-5rem)] bg-[#FAFAFA] py-8 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-sm font-semibold text-stone-700 hover:text-[#111111] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMinimize}
              className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-stone-300 text-xs font-semibold text-stone-700 px-3.5 py-2 rounded-lg transition cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Minimize Window</span>
            </button>
          </div>
        </div>

        {/* Profile Banner & Stats */}
        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#DF1111] text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-sm">
                {initials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-[#111111]">
                    {displayName}
                  </h1>
                  <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-red-50 text-[#DF1111] border border-red-200/70">
                    {user.role || 'Customer'}
                  </span>
                </div>
                <p className="text-sm text-stone-500 mt-0.5">
                  @{form.username} &middot; {form.email}
                </p>
              </div>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center justify-center gap-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer shrink-0"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-stone-100">
            <div className="bg-[#FFFDF8] border border-stone-200/70 rounded-xl p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-red-50 text-[#DF1111] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#111111]">
                  {totalOrders}
                </p>
                <p className="text-xs text-stone-500">Total Orders Placed</p>
              </div>
            </div>

            <div className="bg-[#FFFDF8] border border-stone-200/70 rounded-xl p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#111111]">
                  {deliveredCount}
                </p>
                <p className="text-xs text-stone-500">Orders Delivered</p>
              </div>
            </div>

            <div className="bg-[#FFFDF8] border border-stone-200/70 rounded-xl p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Banknote className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#111111]">
                  ৳{totalSpent}
                </p>
                <p className="text-xs text-stone-500">Total Amount Spent</p>
              </div>
            </div>
          </div>
        </div>

        {/* Personal Info Form */}
        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 sm:p-8">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[#111111]">
              Personal Information
            </h2>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Changes saved
              </span>
            )}
          </div>

          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                First Name
              </label>
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  disabled={!isEditing}
                  value={form.first_name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, first_name: e.target.value }))
                  }
                  placeholder="First name"
                  className="w-full border border-stone-200 rounded-lg pl-10 pr-4 py-2.5 text-sm text-stone-800 disabled:bg-stone-50 disabled:text-stone-600 focus:outline-none focus:border-stone-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Last Name
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={form.last_name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, last_name: e.target.value }))
                }
                placeholder="Last name"
                className="w-full border border-stone-200 rounded-lg px-4 py-2.5 text-sm text-stone-800 disabled:bg-stone-50 disabled:text-stone-600 focus:outline-none focus:border-stone-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Username
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={form.username}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, username: e.target.value }))
                }
                className="w-full border border-stone-200 rounded-lg px-4 py-2.5 text-sm text-stone-800 disabled:bg-stone-50 disabled:text-stone-600 focus:outline-none focus:border-stone-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
                <input
                  type="email"
                  disabled={!isEditing}
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="w-full border border-stone-200 rounded-lg pl-10 pr-4 py-2.5 text-sm text-stone-800 disabled:bg-stone-50 disabled:text-stone-600 focus:outline-none focus:border-stone-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Phone Number
              </label>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
                <input
                  type="tel"
                  disabled={!isEditing}
                  value={form.phone}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  className="w-full border border-stone-200 rounded-lg pl-10 pr-4 py-2.5 text-sm text-stone-800 disabled:bg-stone-50 disabled:text-stone-600 focus:outline-none focus:border-stone-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Default Delivery Address
              </label>
              <div className="relative flex items-center">
                <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  disabled={!isEditing}
                  value={form.address}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, address: e.target.value }))
                  }
                  className="w-full border border-stone-200 rounded-lg pl-10 pr-4 py-2.5 text-sm text-stone-800 disabled:bg-stone-50 disabled:text-stone-600 focus:outline-none focus:border-stone-400"
                />
              </div>
            </div>

            {isEditing && (
              <div className="sm:col-span-2 flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 bg-[#DF1111] hover:bg-[#C50E0E] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-xl shadow-xs transition cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Order History */}
        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#111111] mb-4">
            Order History ({totalOrders})
          </h2>

          {orders.length === 0 ? (
            <p className="text-sm text-stone-500 py-6 text-center">
              You haven&apos;t placed any orders yet.
            </p>
          ) : (
            <div className="divide-y divide-stone-100">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#111111]">
                        #{order.id}
                      </span>
                      <span className="text-xs text-stone-400">&middot;</span>
                      <span className="text-xs font-medium text-stone-600">
                        {order.date}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          order.status === 'Delivered'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-stone-600">
                      {order.itemsSummary}
                    </p>
                    <p className="text-xs text-stone-400">
                      Deliver to: {order.address}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                    <span className="text-base font-extrabold text-[#111111]">
                      ৳{Number(order.total).toFixed(2)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500">
                      {order.paymentMethod === 'cod' ? (
                        <>
                          <Banknote className="w-3.5 h-3.5 text-[#DF1111]" />
                          {order.paymentStatus === 'paid'
                            ? 'Cash on Delivery • Paid'
                            : 'Cash on Delivery • Unpaid'}
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                          Online Paid
                        </>
                      )}
                    </span>
                    {order.status === 'Pending Confirmation' && order.dbId && (
                      <button
                        type="button"
                        onClick={() => onCancelOrder?.(order.dbId)}
                        className="text-[11px] font-semibold text-[#DF1111] hover:underline mt-1 cursor-pointer"
                      >
                        Cancel Order
                      </button>
                    )}
                    {order.rawStatus === 'delivered' && order.dbId && (
                      order.isReviewed ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full mt-1">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          Rated {order.reviewRating}/5
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setReviewOrder(order)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#DF1111] bg-red-50 hover:bg-red-100 border border-red-200 px-2.5 py-1 rounded-lg mt-1 transition cursor-pointer"
                        >
                          <Star className="w-3 h-3" />
                          Rate &amp; Review
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      {reviewOrder && (
        <ReviewOrderModal
          order={reviewOrder}
          onSkip={() => setReviewOrder(null)}
          onSubmitted={(dbId, rating) => {
            onOrderReviewed?.(dbId, rating);
            setReviewOrder(null);
          }}
        />
      )}
    </section>
  );
}
