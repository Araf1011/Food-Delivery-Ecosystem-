import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Bell,
  Bike,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  LogOut,
  MapPin,
  Navigation,
  PackageCheck,
  Phone,
  RefreshCw,
  Store,
} from 'lucide-react';
import { loginUser } from '../services/authService';
import {
  acceptRiderOrder,
  deliverRiderOrder,
  getRiderOrders,
  markRiderArrived,
  pickupRiderOrder,
  registerRider,
} from '../services/deliveryService';

const ACTIVE_STATUSES = ['pending_confirmation', 'confirmed', 'preparing', 'out_for_delivery'];

function statusPill(order) {
  if (order.status === 'delivered') {
    return { label: 'Delivered', cls: 'bg-stone-100 text-stone-700 border-stone-200' };
  }
  if (order.status === 'out_for_delivery') {
    return { label: 'Out for Delivery', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  }
  if (order.ready_for_pickup) {
    return { label: 'Ready for Pickup!', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  }
  switch (order.status) {
    case 'pending_confirmation':
      return { label: 'New Order (Awaiting Kitchen)', cls: 'bg-purple-50 text-purple-700 border-purple-200' };
    case 'confirmed':
    case 'preparing':
      return { label: 'Kitchen Preparing', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
    default:
      return { label: order.status, cls: 'bg-stone-100 text-stone-700 border-stone-200' };
  }
}

function formatApiError(err, fallback = 'Something went wrong.') {
  const data = err?.response?.data;
  if (!data) return 'Unable to reach server. Make sure the backend is running.';
  if (typeof data.detail === 'string') return data.detail;
  const firstKey = Object.keys(data)[0];
  if (firstKey) {
    const val = data[firstKey];
    return Array.isArray(val) ? `${firstKey}: ${val[0]}` : String(val);
  }
  return fallback;
}

export default function RiderPortal({ user, onAuthSuccess, onSignOut, onBackHome }) {
  const isRider = user?.role === 'RIDER';

  // Auth form state
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'signup'
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    password2: '',
  });

  // Dashboard state
  const [activeTab, setActiveTab] = useState('available'); // 'available' | 'active' | 'history'
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [actingId, setActingId] = useState(null);
  const [toast, setToast] = useState('');
  const [newOrderNotice, setNewOrderNotice] = useState(0);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [rejectedIds, setRejectedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(`rider_rejected_${user?.id || ''}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const prevAvailableIdsRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadOrders = async ({ silent = false } = {}) => {
    if (!isRider) return;
    if (!silent) setLoadingOrders(true);
    setLoadError('');
    try {
      const data = await getRiderOrders();
      const list = Array.isArray(data) ? data : [];
      const currentAvailIds = new Set(
        list
          .filter((o) => ACTIVE_STATUSES.includes(o.status) && !o.rider)
          .map((o) => o.id)
      );
      if (prevAvailableIdsRef.current !== null) {
        let newlyAdded = 0;
        currentAvailIds.forEach((id) => {
          if (!prevAvailableIdsRef.current.has(id)) newlyAdded += 1;
        });
        if (newlyAdded > 0) {
          setNewOrderNotice(newlyAdded);
        }
      }
      prevAvailableIdsRef.current = currentAvailIds;
      setOrders(list);
    } catch (err) {
      if (!silent) {
        setLoadError(formatApiError(err, 'Could not load deliveries. Try signing out and back in.'));
      }
    } finally {
      if (!silent) setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (isRider) {
      loadOrders();
    }
  }, [isRider]);

  useEffect(() => {
    if (!isRider || !autoRefresh) return;
    const id = setInterval(() => {
      loadOrders({ silent: true });
    }, 15000);
    return () => clearInterval(id);
  }, [isRider, autoRefresh]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const data = await loginUser(loginForm);
      if (data?.user?.role !== 'RIDER') {
        setAuthError('This account is not a Rider account. Please sign in with a Rider account.');
        return;
      }
      onAuthSuccess?.(data.user);
    } catch (err) {
      setAuthError(formatApiError(err, 'Invalid credentials.'));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthLoading(true);
    try {
      await registerRider(signupForm);
      setAuthSuccess('Rider account created! You can now sign in.');
      setLoginForm({ username: signupForm.username, password: '' });
      setAuthTab('login');
    } catch (err) {
      setAuthError(formatApiError(err, 'Could not register rider account.'));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAccept = async (orderId) => {
    setActingId(orderId);
    try {
      const updated = await acceptRiderOrder(orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setNewOrderNotice(0);
      showToast(`Order #${updated.order_code} accepted! Head to ${updated.restaurant_name}.`);
      setActiveTab('active');
    } catch (err) {
      showToast(formatApiError(err, 'Could not accept order.'));
      loadOrders({ silent: true });
    } finally {
      setActingId(null);
    }
  };

  const handleArrived = async (orderId) => {
    setActingId(orderId);
    try {
      const updated = await markRiderArrived(orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Notified customer & ${updated.restaurant_name} that you arrived!`);
    } catch (err) {
      showToast(formatApiError(err, 'Could not update arrival status.'));
    } finally {
      setActingId(null);
    }
  };

  const handleReject = (order) => {
    setRejectedIds((prev) => {
      const next = [...new Set([...prev, order.id])];
      try {
        localStorage.setItem(`rider_rejected_${user?.id || ''}`, JSON.stringify(next));
      } catch {
        // ignore storage error
      }
      return next;
    });
    showToast(`Order #${order.order_code} skipped.`);
  };

  const handlePickup = async (orderId) => {
    setActingId(orderId);
    try {
      const updated = await pickupRiderOrder(orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Order #${updated.order_code} picked up! Customer notified: On Rider.`);
    } catch (err) {
      showToast(formatApiError(err, 'Could not mark order picked up.'));
    } finally {
      setActingId(null);
    }
  };

  const handleDeliver = async (orderId) => {
    setActingId(orderId);
    try {
      const updated = await deliverRiderOrder(orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Order #${updated.order_code} marked as Delivered!`);
    } catch (err) {
      showToast(formatApiError(err, 'Could not mark order delivered.'));
    } finally {
      setActingId(null);
    }
  };

  /* -------------------- AUTH VIEW -------------------- */
  if (!isRider) {
    return (
      <div className="min-h-screen hero-gradient flex flex-col justify-between px-4 py-8 sm:px-6">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-[#111111] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={onBackHome}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-full bg-[#DF1111] flex items-center justify-center shadow-xs">
              <Bike className="w-4 h-4 text-white" />
            </span>
            <span className="text-[17px] font-bold tracking-[0.06em] text-[#181818]">
              FOODLY RIDER
            </span>
          </button>
        </div>

        <div className="w-full max-w-md mx-auto my-10 bg-white rounded-2xl border border-stone-200/80 shadow-[0_14px_40px_rgba(0,0,0,0.06)] p-7 sm:p-9">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 text-[#DF1111] flex items-center justify-center mx-auto mb-3">
              <Bike className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#111111] tracking-tight">
              Rider Partner Portal
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Pick up ready orders and deliver hot meals across the city
            </p>
          </div>

          <div className="grid grid-cols-2 bg-stone-100 p-1 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setAuthError('');
              }}
              className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                authTab === 'login'
                  ? 'bg-white text-[#111111] shadow-xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Rider Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('signup');
                setAuthError('');
                setAuthSuccess('');
              }}
              className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                authTab === 'signup'
                  ? 'bg-white text-[#111111] shadow-xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Become a Rider
            </button>
          </div>

          {authError && (
            <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {authError}
            </div>
          )}

          {authSuccess && (
            <div className="mb-4 rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              {authSuccess}
            </div>
          )}

          {authTab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Username or Email
                </label>
                <input
                  type="text"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  placeholder="Enter rider username"
                  required
                  className="w-full bg-white border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter your password"
                  required
                  className="w-full bg-white border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-400"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-[#DF1111] hover:bg-[#C50E0E] disabled:opacity-60 text-white text-sm font-semibold py-3 rounded-lg shadow-[0_4px_14px_rgba(223,17,17,0.25)] transition cursor-pointer"
              >
                {authLoading ? 'Signing In...' : 'Sign In as Rider'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="First name"
                  value={signupForm.first_name}
                  onChange={(e) => setSignupForm({ ...signupForm, first_name: e.target.value })}
                  required
                  className="w-full bg-white border border-stone-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-stone-400"
                />
                <input
                  type="text"
                  placeholder="Last name"
                  value={signupForm.last_name}
                  onChange={(e) => setSignupForm({ ...signupForm, last_name: e.target.value })}
                  required
                  className="w-full bg-white border border-stone-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-stone-400"
                />
              </div>
              <input
                type="text"
                placeholder="Username"
                value={signupForm.username}
                onChange={(e) => setSignupForm({ ...signupForm, username: e.target.value })}
                required
                className="w-full bg-white border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-400"
              />
              <input
                type="email"
                placeholder="Email address"
                value={signupForm.email}
                onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                required
                className="w-full bg-white border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-400"
              />
              <input
                type="password"
                placeholder="Password (min 8 chars)"
                value={signupForm.password}
                onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                required
                className="w-full bg-white border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-400"
              />
              <input
                type="password"
                placeholder="Confirm password"
                value={signupForm.password2}
                onChange={(e) => setSignupForm({ ...signupForm, password2: e.target.value })}
                required
                className="w-full bg-white border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-400"
              />
              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-[#DF1111] hover:bg-[#C50E0E] disabled:opacity-60 text-white text-sm font-semibold py-3 rounded-lg shadow-[0_4px_14px_rgba(223,17,17,0.25)] transition cursor-pointer"
              >
                {authLoading ? 'Creating Account...' : 'Create Rider Account'}
              </button>
            </form>
          )}
        </div>

        <div />
      </div>
    );
  }

  /* -------------------- DASHBOARD VIEW -------------------- */
  const availableOrders = orders.filter(
    (o) => ACTIVE_STATUSES.includes(o.status) && !o.rider && !rejectedIds.includes(o.id)
  );
  const myActiveOrders = orders.filter(
    (o) => ACTIVE_STATUSES.includes(o.status) && Number(o.rider) === Number(user.id)
  );
  const myHistoryOrders = orders.filter(
    (o) => o.status === 'delivered'
  );

  const cashToCollect = myActiveOrders
    .filter((o) => o.payment_method === 'cod')
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const visibleOrders =
    activeTab === 'available'
      ? availableOrders
      : activeTab === 'active'
      ? myActiveOrders
      : myHistoryOrders;

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      {/* Top Bar */}
      <header className="bg-white border-b border-stone-200/80 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#DF1111] text-white flex items-center justify-center shadow-xs">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-[#111111]">
                Foodly Rider Portal
              </h1>
              <p className="text-xs text-stone-500">
                Signed in as <strong className="text-stone-800">{user.username}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                autoRefresh
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-white border-stone-200 text-stone-500'
              }`}
            >
              Auto-refresh: {autoRefresh ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => loadOrders()}
              disabled={loadingOrders}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-stone-200 hover:border-stone-300 text-xs font-semibold text-stone-700 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-red-50 text-xs font-semibold text-stone-700 hover:text-[#DF1111] transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {newOrderNotice > 0 && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm font-semibold text-[#DF1111] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 shrink-0 animate-bounce" />
              <span>
                {newOrderNotice} new {newOrderNotice === 1 ? 'order was' : 'orders were'} accepted by a restaurant and {newOrderNotice === 1 ? 'is' : 'are'} ready to claim!
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTab('available');
                setNewOrderNotice(0);
              }}
              className="text-xs font-bold bg-[#DF1111] text-white px-3 py-1 rounded-lg cursor-pointer shrink-0"
            >
              View
            </button>
          </div>
        )}

        {loadError && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm font-semibold text-red-700 flex items-center justify-between gap-3">
            <span>{loadError}</span>
            <button
              type="button"
              onClick={onSignOut}
              className="px-3 py-1.5 rounded-lg bg-[#DF1111] text-white text-xs font-bold cursor-pointer shrink-0"
            >
              Sign In Again
            </button>
          </div>
        )}

        {toast && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4">
            <p className="text-xs font-semibold text-stone-500">Available Pickups</p>
            <p className="text-2xl font-extrabold text-[#DF1111] mt-1">
              {availableOrders.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4">
            <p className="text-xs font-semibold text-stone-500">My Active Deliveries</p>
            <p className="text-2xl font-extrabold text-[#111111] mt-1">
              {myActiveOrders.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4">
            <p className="text-xs font-semibold text-stone-500">Completed Deliveries</p>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">
              {myHistoryOrders.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4">
            <p className="text-xs font-semibold text-stone-500">COD Cash to Collect</p>
            <p className="text-2xl font-extrabold text-amber-600 mt-1">
              ৳{cashToCollect.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
          {[
            { id: 'available', label: `Available Pickups (${availableOrders.length})` },
            { id: 'active', label: `My Active (${myActiveOrders.length})` },
            { id: 'history', label: `History (${myHistoryOrders.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#DF1111] text-white shadow-xs'
                  : 'bg-white border border-stone-200 text-stone-600 hover:text-stone-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {visibleOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200/80 p-10 text-center space-y-2">
            <Bike className="w-10 h-10 text-stone-300 mx-auto" />
            <p className="text-sm font-bold text-stone-700">
              {activeTab === 'available'
                ? 'No orders waiting for pickup right now'
                : activeTab === 'active'
                ? 'You have no active deliveries'
                : 'No completed deliveries yet'}
            </p>
            <p className="text-xs text-stone-500">
              {activeTab === 'available'
                ? 'Orders appear here as soon as a restaurant accepts them.'
                : 'Accepted deliveries will appear under My Active.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleOrders.map((order) => {
              const hasCoords = order.latitude != null && order.longitude != null;
              const mapsUrl = hasCoords
                ? `https://www.google.com/maps/search/?api=1&query=${order.latitude},${order.longitude}`
                : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.delivery_address)}`;
              const pill = statusPill(order);

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-stone-200/80 p-5 flex flex-col justify-between gap-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-extrabold text-[#DF1111] bg-red-50 px-2.5 py-1 rounded-full">
                            #{order.order_code}
                          </span>
                          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${pill.cls}`}>
                            {pill.label}
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold text-[#111111] mt-2 flex items-center gap-1.5">
                          <Store className="w-4 h-4 text-stone-400" />
                          <span>{order.restaurant_name}</span>
                        </h3>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                          order.payment_method === 'cod'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {order.payment_method === 'cod' ? (
                          <>
                            <Banknote className="w-3.5 h-3.5" />
                            <span>COD: ৳{Number(order.total_amount).toFixed(2)}</span>
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Paid Online</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="bg-stone-50 rounded-xl p-3 text-xs text-stone-700 space-y-1.5">
                      <p className="font-semibold text-stone-900">
                        Items ({order.items?.reduce((s, i) => s + i.quantity, 0) || 0}):
                      </p>
                      <p className="text-stone-600">
                        {order.items?.map((i) => `${i.quantity}x ${i.dish_name}`).join(', ')}
                      </p>
                    </div>

                    <div className="space-y-1.5 text-xs text-stone-600">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-[#DF1111] shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <span className="font-semibold text-stone-800">
                            {order.delivery_address}
                          </span>
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="ml-2 inline-flex items-center gap-1 text-[#DF1111] font-semibold hover:underline"
                          >
                            <Navigation className="w-3 h-3" />
                            <span>Map</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-stone-400 shrink-0" />
                        <a
                          href={`tel:${order.phone}`}
                          className="font-semibold text-stone-800 hover:text-[#DF1111]"
                        >
                          {order.phone}
                        </a>
                      </div>

                      {order.notes && (
                        <p className="text-stone-500 italic pl-6">
                          Note: &ldquo;{order.notes}&rdquo;
                        </p>
                      )}

                      <div className="flex items-center gap-2 text-stone-400 pt-0.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{new Date(order.created_at).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {activeTab === 'available' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAccept(order.id)}
                        disabled={actingId === order.id}
                        className="flex-1 bg-[#DF1111] hover:bg-[#C50E0E] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold py-3 rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-2"
                      >
                        <Bike className="w-4 h-4" />
                        <span>
                          {actingId === order.id ? 'Accepting...' : 'Accept'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReject(order)}
                        disabled={actingId === order.id}
                        className="px-4 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs sm:text-sm font-semibold transition cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {activeTab === 'active' && (
                    <div className="space-y-2">
                      {!order.rider_arrived_at_restaurant ? (
                        <button
                          type="button"
                          onClick={() => handleArrived(order.id)}
                          disabled={actingId === order.id}
                          className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold py-2.5 rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-2"
                        >
                          <Store className="w-4 h-4" />
                          <span>
                            {actingId === order.id ? 'Updating...' : 'Arrived at Restaurant'}
                          </span>
                        </button>
                      ) : (
                        <div className="w-full rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800 flex items-center justify-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Arrived at Restaurant (Customer &amp; Kitchen Notified)</span>
                        </div>
                      )}

                      {order.status === 'out_for_delivery' ? (
                        <button
                          type="button"
                          onClick={() => handleDeliver(order.id)}
                          disabled={actingId === order.id}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold py-3 rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-2"
                        >
                          <PackageCheck className="w-4 h-4" />
                          <span>
                            {actingId === order.id
                              ? 'Completing...'
                              : order.payment_method === 'cod'
                              ? `Mark Delivered & Cash Collected (৳${Number(order.total_amount).toFixed(2)})`
                              : 'Mark Delivered'}
                          </span>
                        </button>
                      ) : order.ready_for_pickup ? (
                        <button
                          type="button"
                          onClick={() => handlePickup(order.id)}
                          disabled={actingId === order.id}
                          className="w-full bg-[#111111] hover:bg-stone-800 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold py-2.5 rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-2"
                        >
                          <Bike className="w-4 h-4" />
                          <span>
                            {actingId === order.id ? 'Starting Delivery...' : 'Picked Up • Start Delivery'}
                          </span>
                        </button>
                      ) : (
                        <p className="text-[11px] text-center font-medium text-stone-500 bg-stone-50 border border-stone-200/70 rounded-xl py-2 px-3">
                          Kitchen is preparing. You&apos;ll be notified here when it&apos;s Ready for Pickup.
                        </p>
                      )}
                    </div>
                  )}

                  {activeTab === 'history' && (
                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        Delivered
                      </span>
                      <span className="font-bold text-stone-800">
                        ৳{Number(order.total_amount).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
