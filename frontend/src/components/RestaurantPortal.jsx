import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  CreditCard,
  DollarSign,
  Edit3,
  Eye,
  EyeOff,
  LogOut,
  MapPin,
  Phone,
  Plus,
  Power,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  Store,
  Trash2,
  TrendingUp,
  UtensilsCrossed,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { loginUser, logoutUser } from '../services/authService';
import {
  confirmRestaurantOrder,
  createMenuItem,
  declineRestaurantOrder,
  deleteMenuItem,
  getMenuItems,
  getMyRestaurant,
  getRestaurantOrders,
  prepareRestaurantOrder,
  readyRestaurantOrder,
  registerRestaurantOwner,
  updateMenuItem,
  updateMyRestaurant,
} from '../services/restaurantService';

const STATUS_BADGES = {
  pending_confirmation: {
    label: 'Incoming • Needs Confirmation',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  confirmed: {
    label: 'Confirmed • Preparing Soon',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  preparing: {
    label: 'Preparing in Kitchen',
    className: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  out_for_delivery: {
    label: 'On Rider',
    className: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  delivered: {
    label: 'Delivered',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
};

const PREP_TIME_OPTIONS = [15, 25, 35, 45];

const SUGGESTED_CATEGORIES = [
  'Burger',
  'Pizza',
  'Chicken',
  'Noodles',
  'Sandwich',
  'Dessert',
  'Coffee',
  'Healthy',
  'Sushi',
  'Tacos',
  'Seafood',
  'Drinks',
];

function playNewOrderChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Ignore browser audio autoplay restrictions
  }
}

export default function RestaurantPortal({ user, onAuthSuccess, onSignOut, onBackHome }) {
  const isRestaurantUser = user?.role === 'RESTAURANT';

  // Auth gate state
  const [authTab, setAuthTab] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [regForm, setRegForm] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    password2: '',
    restaurant_name: '',
    cuisine: '',
    restaurant_address: '',
    restaurant_phone: '',
  });

  // Portal sections & data state
  const [section, setSection] = useState('orders'); // 'orders' | 'menu' | 'earnings' | 'settings'
  const [restaurant, setRestaurant] = useState(null);
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [orderTab, setOrderTab] = useState('incoming');
  const [portalError, setPortalError] = useState('');
  const [portalSuccess, setPortalSuccess] = useState('');

  // Live polling & alert state
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevIncomingCountRef = useRef(null);

  // Per-order selected prep time (default 25 min)
  const [prepTimes, setPrepTimes] = useState({});

  // Menu form state
  const [showDishForm, setShowDishForm] = useState(false);
  const [editingDishId, setEditingDishId] = useState(null);
  const [dishSaving, setDishSaving] = useState(false);
  const [dishForm, setDishForm] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    image_url: '',
    is_available: true,
  });

  // Settings form state
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsForm, setSettingsForm] = useState({
    name: '',
    cuisine: '',
    address: '',
    phone: '',
    opening_hours: '',
    description: '',
  });

  const loadPortalData = useCallback(
    async ({ silent = false } = {}) => {
      if (!isRestaurantUser) return;
      if (!silent) {
        setLoading(true);
        setPortalError('');
      }
      try {
        const [restData, ordersData, menuData] = await Promise.all([
          getMyRestaurant(),
          getRestaurantOrders(),
          getMenuItems(),
        ]);
        setRestaurant(restData);
        setSettingsForm({
          name: restData.name || '',
          cuisine: restData.cuisine || '',
          address: restData.address || '',
          phone: restData.phone || '',
          opening_hours: restData.opening_hours || '09:00 AM - 11:00 PM',
          description: restData.description || '',
        });

        const nextOrders = Array.isArray(ordersData) ? ordersData : [];
        const nextIncoming = nextOrders.filter(
          (o) => o.status === 'pending_confirmation'
        ).length;

        if (
          prevIncomingCountRef.current !== null &&
          nextIncoming > prevIncomingCountRef.current &&
          soundEnabled
        ) {
          playNewOrderChime();
        }
        prevIncomingCountRef.current = nextIncoming;

        setOrders(nextOrders);
        setMenuItems(Array.isArray(menuData) ? menuData : []);
      } catch {
        if (!silent) {
          setPortalError(
            'Could not load restaurant data. Make sure the backend server is running.'
          );
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [isRestaurantUser, soundEnabled]
  );

  useEffect(() => {
    loadPortalData();
  }, [loadPortalData]);

  // 15-second auto-refresh polling
  useEffect(() => {
    if (!isRestaurantUser || !autoRefresh) return undefined;
    const timer = setInterval(() => {
      loadPortalData({ silent: true });
    }, 15000);
    return () => clearInterval(timer);
  }, [isRestaurantUser, autoRefresh, loadPortalData]);

  const showToast = (msg) => {
    setPortalSuccess(msg);
    setTimeout(() => setPortalSuccess(''), 3000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const data = await loginUser(loginForm);
      if (data?.user?.role !== 'RESTAURANT') {
        logoutUser();
        setAuthError(
          `Signed in account "${data?.user?.username}" has role "${data?.user?.role}". Please use a Restaurant Partner account or register one.`
        );
        return;
      }
      onAuthSuccess?.(data.user);
    } catch (err) {
      setAuthError(err?.response?.data?.detail || 'Invalid username or password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (regForm.password !== regForm.password2) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      await registerRestaurantOwner(regForm);
      const data = await loginUser({
        username: regForm.username,
        password: regForm.password,
      });
      onAuthSuccess?.(data.user);
    } catch (err) {
      const msg = err?.response?.data;
      if (msg && typeof msg === 'object') {
        const firstKey = Object.keys(msg)[0];
        const firstVal = Array.isArray(msg[firstKey]) ? msg[firstKey][0] : msg[firstKey];
        setAuthError(`${firstKey}: ${firstVal}`);
      } else {
        setAuthError('Registration failed. Please check your details.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOrderAction = async (orderId, actionFn, extraArg) => {
    setActionId(orderId);
    setPortalError('');
    try {
      await actionFn(orderId, extraArg);
      await loadPortalData({ silent: true });
    } catch {
      setPortalError('Failed to update order status. Please try again.');
    } finally {
      setActionId(null);
    }
  };

  const handleToggleStoreActive = async () => {
    if (!restaurant) return;
    try {
      const updated = await updateMyRestaurant({ is_active: !restaurant.is_active });
      setRestaurant(updated);
      showToast(
        updated.is_active
          ? 'Store is now OPEN for orders.'
          : 'Store is now CLOSED (paused).'
      );
    } catch {
      setPortalError('Could not update store status.');
    }
  };

  const openAddDish = () => {
    setEditingDishId(null);
    setDishForm({
      name: '',
      category: '',
      price: '',
      description: '',
      image_url: '',
      is_available: true,
    });
    setShowDishForm(true);
  };

  const openEditDish = (item) => {
    setEditingDishId(item.id);
    setDishForm({
      name: item.name || '',
      category: item.category || '',
      price: String(item.price ?? ''),
      description: item.description || '',
      image_url: item.image_url || '',
      is_available: Boolean(item.is_available),
    });
    setShowDishForm(true);
  };

  const handleSaveDish = async (e) => {
    e.preventDefault();
    setDishSaving(true);
    setPortalError('');
    try {
      const payload = {
        ...dishForm,
        price: Number(dishForm.price).toFixed(2),
      };
      if (editingDishId) {
        await updateMenuItem(editingDishId, payload);
        showToast('Dish updated successfully.');
      } else {
        await createMenuItem(payload);
        showToast('New dish added to your menu.');
      }
      setShowDishForm(false);
      await loadPortalData({ silent: true });
    } catch (err) {
      const data = err?.response?.data;
      const status = err?.response?.status;
      if (status === 401) {
        setPortalError('Session expired. Please sign out and sign back in.');
      } else if (data && typeof data === 'object') {
        const firstKey = Object.keys(data)[0];
        const firstVal = Array.isArray(data[firstKey]) ? data[firstKey][0] : data[firstKey];
        setPortalError(`Error — ${firstKey}: ${firstVal}`);
      } else if (data) {
        setPortalError(String(data));
      } else {
        setPortalError('Could not save dish. Backend may be offline or session expired — try signing out and back in.');
      }
    } finally {
      setDishSaving(false);
    }
  };

  const handleToggleDishAvailable = async (item) => {
    try {
      await updateMenuItem(item.id, { is_available: !item.is_available });
      setMenuItems((prev) =>
        prev.map((m) =>
          m.id === item.id ? { ...m, is_available: !m.is_available } : m
        )
      );
    } catch {
      setPortalError('Could not update dish availability.');
    }
  };

  const handleDeleteDish = async (itemId) => {
    try {
      await deleteMenuItem(itemId);
      setMenuItems((prev) => prev.filter((m) => m.id !== itemId));
      showToast('Dish removed from menu.');
    } catch {
      setPortalError('Could not delete dish.');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsSaving(true);
    setPortalError('');
    try {
      const updated = await updateMyRestaurant(settingsForm);
      setRestaurant(updated);
      showToast('Restaurant profile & hours saved.');
    } catch {
      setPortalError('Failed to save restaurant settings.');
    } finally {
      setSettingsSaving(false);
    }
  };

  // Auth Gate View
  if (!isRestaurantUser) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-center py-10 px-4 sm:px-6">
        <div className="max-w-lg w-full mx-auto space-y-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 hover:text-[#DF1111] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Foodly Store
          </button>

          <div className="bg-white border border-stone-200/80 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-red-50 text-[#DF1111] flex items-center justify-center">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-[#111111]">
                  Restaurant Partner Portal
                </h1>
                <p className="text-xs text-stone-500">
                  Manage incoming orders, menu items, earnings, and kitchen hours
                </p>
              </div>
            </div>

            {user && user.role !== 'RESTAURANT' && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl p-3">
                Currently signed in as <strong>{user.username}</strong> ({user.role}). Sign in with a Restaurant account below.
              </div>
            )}

            <div className="grid grid-cols-2 bg-stone-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthError('');
                }}
                className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition cursor-pointer ${
                  authTab === 'login'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                Partner Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setAuthError('');
                }}
                className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition cursor-pointer ${
                  authTab === 'register'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                Register Restaurant
              </button>
            </div>

            {authError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3">
                {authError}
              </div>
            )}

            {authTab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={loginForm.username}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, username: e.target.value })
                    }
                    placeholder="restaurant_owner"
                    className="w-full px-3.5 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, password: e.target.value })
                      }
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 pr-10 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 bg-[#DF1111] hover:bg-[#c50e0e] text-white text-sm font-bold rounded-xl transition disabled:opacity-60 cursor-pointer"
                >
                  {authLoading ? 'Signing in...' : 'Sign In to Kitchen Portal'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.first_name}
                      onChange={(e) =>
                        setRegForm({ ...regForm, first_name: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.last_name}
                      onChange={(e) =>
                        setRegForm({ ...regForm, last_name: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Restaurant Name
                  </label>
                  <input
                    type="text"
                    required
                    value={regForm.restaurant_name}
                    onChange={(e) =>
                      setRegForm({ ...regForm, restaurant_name: e.target.value })
                    }
                    placeholder="e.g. Spice & Smoke"
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                  />
                  <p className="text-[11px] text-stone-400 mt-1">
                    Orders placed for this restaurant name will appear in your live queue.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Cuisine
                    </label>
                    <input
                      type="text"
                      value={regForm.cuisine}
                      onChange={(e) =>
                        setRegForm({ ...regForm, cuisine: e.target.value })
                      }
                      placeholder="Burgers, Pizza..."
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={regForm.restaurant_phone}
                      onChange={(e) =>
                        setRegForm({ ...regForm, restaurant_phone: e.target.value })
                      }
                      placeholder="+880..."
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Restaurant Address
                  </label>
                  <input
                    type="text"
                    value={regForm.restaurant_address}
                    onChange={(e) =>
                      setRegForm({ ...regForm, restaurant_address: e.target.value })
                    }
                    placeholder="Street, City"
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Username
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.username}
                      onChange={(e) =>
                        setRegForm({ ...regForm, username: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={regForm.email}
                      onChange={(e) =>
                        setRegForm({ ...regForm, email: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={regForm.password}
                      onChange={(e) =>
                        setRegForm({ ...regForm, password: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      value={regForm.password2}
                      onChange={(e) =>
                        setRegForm({ ...regForm, password2: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 bg-[#DF1111] hover:bg-[#c50e0e] text-white text-sm font-bold rounded-xl transition disabled:opacity-60 cursor-pointer"
                >
                  {authLoading ? 'Creating Restaurant...' : 'Create Restaurant Account'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Order categorization
  const incomingOrders = orders.filter((o) => o.status === 'pending_confirmation');
  const activeOrders = orders.filter(
    (o) => o.status === 'confirmed' || o.status === 'preparing'
  );
  const historyOrders = orders.filter(
    (o) => o.status === 'out_for_delivery' || o.status === 'delivered'
  );

  const visibleOrders =
    orderTab === 'incoming'
      ? incomingOrders
      : orderTab === 'active'
      ? activeOrders
      : historyOrders;

  // Earnings breakdown
  const todayStr = new Date().toDateString();
  const todayRevenue = orders
    .filter(
      (o) =>
        o.payment_status === 'paid' &&
        new Date(o.created_at).toDateString() === todayStr
    )
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const onlinePaidRevenue = orders
    .filter((o) => o.payment_method === 'online' && o.payment_status === 'paid')
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const codCollectedRevenue = orders
    .filter((o) => o.payment_method === 'cod' && o.payment_status === 'paid')
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const codPendingRevenue = orders
    .filter((o) => o.payment_method === 'cod' && o.payment_status !== 'paid')
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const totalPaidRevenue = onlinePaidRevenue + codCollectedRevenue;

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      {/* Portal Top Bar */}
      <header className="bg-white border-b border-stone-200/80 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#DF1111] text-white flex items-center justify-center shrink-0">
              <Store className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-base sm:text-lg tracking-tight truncate">
                  {restaurant?.name || 'Restaurant Portal'}
                </span>
                {restaurant && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      restaurant.is_approved
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {restaurant.is_approved ? 'Approved' : 'Pending Approval'}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-stone-500 truncate">
                {restaurant?.opening_hours || '09:00 AM - 11:00 PM'} • {user?.username}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Open / Closed Store Toggle */}
            {restaurant && (
              <button
                type="button"
                onClick={handleToggleStoreActive}
                title="Toggle store Open / Closed"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border transition cursor-pointer ${
                  restaurant.is_active
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-stone-100 text-stone-600 border-stone-300 hover:bg-stone-200'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{restaurant.is_active ? 'Open' : 'Closed'}</span>
              </button>
            )}

            {/* Sound Alert Toggle */}
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              title={soundEnabled ? 'Mute new order sound' : 'Unmute new order sound'}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                soundEnabled
                  ? 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                  : 'bg-stone-100 border-stone-200 text-stone-400'
              }`}
            >
              {soundEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
            </button>

            {/* Auto-refresh Toggle */}
            <button
              type="button"
              onClick={() => setAutoRefresh((a) => !a)}
              title="Toggle 15s live auto-refresh"
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-xl border transition cursor-pointer ${
                autoRefresh
                  ? 'bg-red-50/70 text-[#DF1111] border-red-200'
                  : 'bg-white text-stone-500 border-stone-200'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  autoRefresh ? 'bg-[#DF1111] animate-pulse' : 'bg-stone-300'
                }`}
              />
              Live
            </button>

            <button
              type="button"
              onClick={() => loadPortalData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-stone-200 rounded-xl bg-white hover:bg-stone-50 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 rounded-xl bg-red-50/60 hover:bg-red-100 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center gap-1 overflow-x-auto border-t border-stone-100">
          {[
            { id: 'orders', label: 'Orders', icon: Clock, badge: incomingOrders.length },
            { id: 'menu', label: 'Menu', icon: UtensilsCrossed, badge: menuItems.length },
            { id: 'earnings', label: 'Earnings', icon: TrendingUp },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#DF1111] text-[#DF1111]'
                    : 'border-transparent text-stone-500 hover:text-[#111111]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active
                        ? 'bg-[#DF1111] text-white'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
        {portalError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm rounded-xl p-3.5">
            {portalError}
          </div>
        )}
        {portalSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm rounded-xl p-3.5">
            {portalSuccess}
          </div>
        )}

        {/* ==================== ORDERS SECTION ==================== */}
        {section === 'orders' && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-stone-200/80 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
                  <span>Incoming Orders</span>
                  <Clock className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-extrabold mt-2">{incomingOrders.length}</p>
              </div>
              <div className="bg-white border border-stone-200/80 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
                  <span>In Kitchen</span>
                  <ChefHat className="w-4 h-4 text-orange-500" />
                </div>
                <p className="text-2xl font-extrabold mt-2">{activeOrders.length}</p>
              </div>
              <div className="bg-white border border-stone-200/80 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
                  <span>On Rider / Delivered</span>
                  <Bike className="w-4 h-4 text-purple-500" />
                </div>
                <p className="text-2xl font-extrabold mt-2">{historyOrders.length}</p>
              </div>
              <div className="bg-white border border-stone-200/80 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between text-stone-500 text-xs font-semibold">
                  <span>Paid Revenue</span>
                  <DollarSign className="w-4 h-4 text-emerald-500" />
                </div>
                <p className="text-2xl font-extrabold mt-2">৳{totalPaidRevenue.toFixed(2)}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-3">
              {[
                { id: 'incoming', label: 'Incoming', count: incomingOrders.length },
                { id: 'active', label: 'Active Kitchen', count: activeOrders.length },
                { id: 'history', label: 'On Rider & History', count: historyOrders.length },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOrderTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                    orderTab === tab.id
                      ? 'bg-[#111111] text-white'
                      : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      orderTab === tab.id
                        ? 'bg-white/20 text-white'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {visibleOrders.length === 0 ? (
              <div className="bg-white border border-stone-200/80 rounded-2xl p-12 text-center space-y-2">
                <UtensilsCrossed className="w-8 h-8 text-stone-300 mx-auto" />
                <p className="text-sm font-bold text-stone-700">No orders in this queue</p>
                <p className="text-xs text-stone-400">
                  New orders placed for {restaurant?.name || 'your restaurant'} will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleOrders.map((order) => {
                  const badge = STATUS_BADGES[order.status] || {
                    label: order.status_label || order.status,
                    className: 'bg-stone-100 text-stone-700 border-stone-200',
                  };
                  const isBusy = actionId === order.id;
                  const selectedPrep = prepTimes[order.id] || 25;

                  return (
                    <div
                      key={order.id}
                      className="bg-white border border-stone-200/80 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-2xs"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-extrabold text-base">
                                #{order.order_code}
                              </span>
                              <span
                                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                              {order.estimated_prep_minutes && (
                                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                                  Prep: {order.estimated_prep_minutes}m
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-stone-400 mt-0.5">
                              {new Date(order.created_at).toLocaleString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-extrabold text-base">
                              ৳{Number(order.total_amount).toFixed(2)}
                            </p>
                            <span
                              className={`text-[10px] font-bold uppercase ${
                                order.payment_status === 'paid'
                                  ? 'text-emerald-600'
                                  : 'text-amber-600'
                              }`}
                            >
                              {order.payment_method === 'online'
                                ? 'Online Paid'
                                : order.payment_status === 'paid'
                                ? 'COD • Paid'
                                : 'COD • Unpaid'}
                            </span>
                          </div>
                        </div>

                        <div className="bg-stone-50 border border-stone-100 rounded-xl p-3 space-y-1">
                          {order.items?.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between text-xs"
                            >
                              <span className="font-medium text-stone-800">
                                {item.quantity}x {item.dish_name}
                              </span>
                              <span className="text-stone-500">
                                ৳{(Number(item.unit_price) * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>

                        {order.rider_arrived_at_restaurant && order.status !== 'delivered' && (
                          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800">
                            Note: Rider{order.rider_username ? ` (${order.rider_username})` : ''} has arrived at your restaurant.
                          </div>
                        )}

                        <div className="space-y-1.5 text-xs text-stone-600">
                          <div className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#DF1111] shrink-0 mt-0.5" />
                            <span>{order.delivery_address}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>{order.phone}</span>
                          </div>
                          {order.notes && (
                            <p className="text-[11px] italic text-stone-500 bg-amber-50/60 px-2.5 py-1.5 rounded-lg">
                              Note: &ldquo;{order.notes}&rdquo;
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-stone-100 space-y-2.5">
                        {order.status === 'pending_confirmation' && (
                          <>
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-stone-600">
                                Est. Prep Time:
                              </span>
                              <div className="flex items-center gap-1">
                                {PREP_TIME_OPTIONS.map((mins) => (
                                  <button
                                    key={mins}
                                    type="button"
                                    onClick={() =>
                                      setPrepTimes((prev) => ({ ...prev, [order.id]: mins }))
                                    }
                                    className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                                      selectedPrep === mins
                                        ? 'bg-[#111111] text-white border-[#111111]'
                                        : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                                    }`}
                                  >
                                    {mins}m
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleOrderAction(
                                    order.id,
                                    confirmRestaurantOrder,
                                    selectedPrep
                                  )
                                }
                                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition disabled:opacity-50 cursor-pointer"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                Confirm ({selectedPrep}m)
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleOrderAction(order.id, declineRestaurantOrder)
                                }
                                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold rounded-xl transition disabled:opacity-50 cursor-pointer"
                              >
                                <XCircle className="w-4 h-4" />
                                Decline
                              </button>
                            </div>
                          </>
                        )}

                        {order.status === 'confirmed' && (
                          order.ready_for_pickup ? (
                            <div className="w-full rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800 flex items-center justify-center gap-1.5">
                              <Bike className="w-4 h-4 text-emerald-600" />
                              <span>Ready for Pickup — Rider Notified</span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleOrderAction(order.id, readyRestaurantOrder)
                              }
                              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#111111] hover:bg-[#DF1111] text-white text-xs font-bold rounded-xl transition disabled:opacity-50 cursor-pointer"
                            >
                              <Bike className="w-4 h-4" />
                              Ready for Pickup (Notify Rider)
                            </button>
                          )
                        )}

                        {order.status === 'preparing' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleOrderAction(order.id, readyRestaurantOrder)
                            }
                            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-[#111111] hover:bg-[#DF1111] text-white text-xs font-bold rounded-xl transition disabled:opacity-50 cursor-pointer"
                          >
                            <Bike className="w-4 h-4" />
                            Hand Off to Rider
                          </button>
                        )}

                        {(order.status === 'out_for_delivery' ||
                          order.status === 'delivered') && (
                          <div className="w-full flex items-center justify-between text-xs font-semibold text-stone-500">
                            <span className="inline-flex items-center gap-1.5">
                              <ShieldCheck className="w-4 h-4 text-emerald-500" />
                              {order.status === 'delivered'
                                ? 'Order completed & delivered'
                                : 'On Rider — awaiting delivery'}
                            </span>
                            <span className="text-[11px] text-stone-400">
                              Rider: Foodly Fleet
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ==================== MENU SECTION ==================== */}
        {section === 'menu' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold">Menu Management</h2>
                <p className="text-xs text-stone-500">
                  Add dishes, update prices, or toggle stock availability instantly.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddDish}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#DF1111] hover:bg-[#c50e0e] text-white text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add New Dish
              </button>
            </div>

            {showDishForm && (
              <form
                onSubmit={handleSaveDish}
                className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm sm:text-base">
                    {editingDishId ? 'Edit Dish' : 'Add New Dish'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowDishForm(false)}
                    className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Dish Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={dishForm.name}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, name: e.target.value })
                      }
                      placeholder="e.g. Spicy Crispy Burger"
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      list="foodly-dish-categories"
                      value={dishForm.category}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, category: e.target.value })
                      }
                      placeholder="Select or type category..."
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                    <datalist id="foodly-dish-categories">
                      {SUGGESTED_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Price ($) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={dishForm.price}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, price: e.target.value })
                      }
                      placeholder="12.50"
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-stone-500 mr-1">
                    Quick Pick Category:
                  </span>
                  {SUGGESTED_CATEGORIES.map((cat) => {
                    const isSelected =
                      dishForm.category.trim().toLowerCase() === cat.toLowerCase();
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setDishForm({ ...dishForm, category: cat })}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                          isSelected
                            ? 'bg-[#DF1111] text-white border-[#DF1111]'
                            : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      value={dishForm.description}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, description: e.target.value })
                      }
                      placeholder="Short mouth-watering description"
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Image URL (optional)
                    </label>
                    <input
                      type="url"
                      value={dishForm.image_url}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, image_url: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dishForm.is_available}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, is_available: e.target.checked })
                      }
                      className="rounded accent-[#DF1111]"
                    />
                    Available for ordering right now
                  </label>
                  <button
                    type="submit"
                    disabled={dishSaving}
                    className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#111111] hover:bg-[#DF1111] text-white text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {dishSaving ? 'Saving...' : editingDishId ? 'Update Dish' : 'Save Dish'}
                  </button>
                </div>
              </form>
            )}

            {menuItems.length === 0 ? (
              <div className="bg-white border border-stone-200/80 rounded-2xl p-12 text-center space-y-2">
                <UtensilsCrossed className="w-8 h-8 text-stone-300 mx-auto" />
                <p className="text-sm font-bold text-stone-700">Your menu is empty</p>
                <p className="text-xs text-stone-400">
                  Click &ldquo;Add New Dish&rdquo; above to create your first menu item.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-stone-200/80 rounded-2xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                            {item.category || 'Uncategorized'}
                          </span>
                          <h3 className="font-bold text-sm text-[#111111]">
                            {item.name}
                          </h3>
                        </div>
                        <span className="font-extrabold text-sm text-[#DF1111]">
                          ৳{Number(item.price).toFixed(2)}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-xs text-stone-500 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleDishAvailable(item)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                          item.is_available
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-stone-100 text-stone-500 border-stone-200'
                        }`}
                      >
                        {item.is_available ? 'In Stock' : 'Out of Stock'}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditDish(item)}
                          className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50 cursor-pointer"
                          title="Edit dish"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDish(item.id)}
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete dish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== EARNINGS SECTION ==================== */}
        {section === 'earnings' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-extrabold">Earnings &amp; Payouts</h2>
              <p className="text-xs text-stone-500">
                Breakdown of online payments, collected COD, and pending COD orders.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-stone-200/80 rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                  <span>Today&apos;s Paid Revenue</span>
                  <TrendingUp className="w-4 h-4 text-[#DF1111]" />
                </div>
                <p className="text-2xl font-extrabold mt-2">৳{todayRevenue.toFixed(2)}</p>
              </div>
              <div className="bg-white border border-stone-200/80 rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                  <span>Online Paid</span>
                  <CreditCard className="w-4 h-4 text-blue-500" />
                </div>
                <p className="text-2xl font-extrabold mt-2">
                  ৳{onlinePaidRevenue.toFixed(2)}
                </p>
              </div>
              <div className="bg-white border border-stone-200/80 rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                  <span>COD Collected</span>
                  <Wallet className="w-4 h-4 text-emerald-500" />
                </div>
                <p className="text-2xl font-extrabold mt-2">
                  ৳{codCollectedRevenue.toFixed(2)}
                </p>
              </div>
              <div className="bg-white border border-stone-200/80 rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                  <span>COD Pending</span>
                  <Clock className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-extrabold mt-2">
                  ৳{codPendingRevenue.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="bg-white border border-stone-200/80 rounded-2xl p-5">
              <h3 className="text-sm font-bold mb-3">Recent Transactions</h3>
              {orders.length === 0 ? (
                <p className="text-xs text-stone-400">No orders recorded yet.</p>
              ) : (
                <div className="divide-y divide-stone-100">
                  {orders.slice(0, 10).map((o) => (
                    <div
                      key={o.id}
                      className="py-2.5 flex items-center justify-between text-xs sm:text-sm"
                    >
                      <div>
                        <span className="font-bold">#{o.order_code}</span>
                        <span className="text-stone-400 ml-2 text-xs">
                          {new Date(o.created_at).toLocaleDateString()} •{' '}
                          {o.payment_method.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            o.payment_status === 'paid'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {o.payment_status === 'paid' ? 'Paid' : 'Pending COD'}
                        </span>
                        <span className="font-extrabold">
                          ৳{Number(o.total_amount).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== SETTINGS SECTION ==================== */}
        {section === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-2xl bg-white border border-stone-200/80 rounded-2xl p-6 space-y-4"
          >
            <div>
              <h2 className="text-lg font-extrabold">Restaurant Profile &amp; Hours</h2>
              <p className="text-xs text-stone-500">
                Keep your kitchen details and operating hours up to date.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Restaurant Name
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.name}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Cuisine
                </label>
                <input
                  type="text"
                  value={settingsForm.cuisine}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, cuisine: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={settingsForm.phone}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, phone: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Opening Hours
                </label>
                <input
                  type="text"
                  value={settingsForm.opening_hours}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      opening_hours: e.target.value,
                    })
                  }
                  placeholder="09:00 AM - 11:00 PM"
                  className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Address
              </label>
              <input
                type="text"
                value={settingsForm.address}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, address: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={settingsForm.description}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, description: e.target.value })
                }
                placeholder="Tell customers about your kitchen..."
                className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#DF1111]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={settingsSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#DF1111] hover:bg-[#c50e0e] text-white text-xs sm:text-sm font-bold rounded-xl transition disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {settingsSaving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
