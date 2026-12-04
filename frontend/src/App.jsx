import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PopularCategories from './components/PopularCategories';
import FeaturedRestaurants from './components/FeaturedRestaurants';
import RestaurantMenu from './components/RestaurantMenu';
import Checkout from './components/Checkout';
import Login from './components/Login';
import SignUp from './components/SignUp';
import Profile from './components/Profile';
import MenuPage from './components/MenuPage';
import RestaurantsPage from './components/RestaurantsPage';
import AboutPage from './components/AboutPage';
import HomeSections from './components/HomeSections';
import Footer from './components/Footer';
import OfferFlashCard from './components/OfferFlashCard';
import OrderTrackerModal from './components/OrderTrackerModal';
import CartDrawer from './components/CartDrawer';
import RestaurantPortal from './components/RestaurantPortal';
import RiderPortal from './components/RiderPortal';
import PaymentResultPage from './components/PaymentResultPage';
import ResetPassword from './components/ResetPassword';
import ReviewOrderModal from './components/ReviewOrderModal';
import { RESTAURANTS, mergeStorefrontRestaurants } from './data/restaurants';
import { logoutUser } from './services/authService';
import { cancelOrder, getMyOrders } from './services/orderService';
import { getPublicRestaurants } from './services/restaurantService';

const INITIAL_CART = [];

function parseHashRoute(restaurantList = RESTAURANTS) {
  const rawHash = (window.location.hash || '').replace(/^#\/?/, '');
  const hash = rawHash.toLowerCase();
  if (hash === 'login') {
    return { view: 'login', activeNav: 'Home', restaurant: null, profileMode: 'closed' };
  }
  if (hash === 'signup') {
    return { view: 'signup', activeNav: 'Home', restaurant: null, profileMode: 'closed' };
  }
  if (hash === 'restaurant-portal') {
    return { view: 'restaurant-portal', activeNav: 'Home', restaurant: null, profileMode: 'closed' };
  }
  if (hash === 'rider-portal') {
    return { view: 'rider-portal', activeNav: 'Home', restaurant: null, profileMode: 'closed' };
  }
  if (hash.startsWith('reset-password/')) {
    const parts = rawHash.split('/');
    return {
      view: 'reset-password',
      activeNav: 'Home',
      restaurant: null,
      profileMode: 'closed',
      resetUid: parts[1] || '',
      resetToken: parts[2] || '',
    };
  }
  if (hash.startsWith('payment/')) {
    const parts = rawHash.split('/');
    const result = (parts[1] || '').toLowerCase();
    return {
      view: result === 'success' ? 'payment-success' : 'payment-failed',
      activeNav: 'Home',
      restaurant: null,
      profileMode: 'closed',
      paymentOrderCode: parts[2] || '',
      paymentExtra: parts[3] || '',
    };
  }
  if (hash === 'menu') {
    return { view: 'home', activeNav: 'Menu', restaurant: null, profileMode: 'closed' };
  }
  if (hash === 'restaurants') {
    return { view: 'home', activeNav: 'Restaurants', restaurant: null, profileMode: 'closed' };
  }
  if (hash === 'about') {
    return { view: 'home', activeNav: 'About', restaurant: null, profileMode: 'closed' };
  }
  if (hash === 'profile') {
    return { view: 'home', activeNav: 'Home', restaurant: null, profileMode: 'expanded' };
  }
  if (hash.startsWith('restaurant/')) {
    const slug = hash.replace('restaurant/', '');
    const found = restaurantList.find((r) => r.id.toLowerCase() === slug) || null;
    return {
      view: 'home',
      activeNav: found ? 'Restaurants' : 'Home',
      restaurant: found,
      profileMode: 'closed',
    };
  }
  return { view: 'home', activeNav: 'Home', restaurant: null, profileMode: 'closed' };
}

export default function App() {
  const initialRoute = parseHashRoute();
  const [view, setView] = useState(initialRoute.view); // 'home' | 'login' | 'signup'
  const [activeNav, setActiveNav] = useState(initialRoute.activeNav);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [restaurants, setRestaurants] = useState(RESTAURANTS);
  const [selectedRestaurant, setSelectedRestaurant] = useState(initialRoute.restaurant);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [cartItems, setCartItems] = useState(INITIAL_CART);
  const [promoCode, setPromoCode] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showTracker, setShowTracker] = useState(false);
  const [refreshingOrders, setRefreshingOrders] = useState(false);
  const [showOffer, setShowOffer] = useState(() => {
    try {
      return !sessionStorage.getItem('foodly_offer_seen');
    } catch {
      return true;
    }
  });
  const [profileMode, setProfileMode] = useState(initialRoute.profileMode); // 'closed' | 'minimized' | 'expanded'
  const [paymentData, setPaymentData] = useState(() =>
    initialRoute.view === 'payment-success' || initialRoute.view === 'payment-failed'
      ? {
          orderCode: initialRoute.paymentOrderCode || '',
          extra: initialRoute.paymentExtra || '',
        }
      : null
  );
  const [resetParams, setResetParams] = useState(() =>
    initialRoute.view === 'reset-password'
      ? { uid: initialRoute.resetUid || '', token: initialRoute.resetToken || '' }
      : null
  );
  const [orders, setOrders] = useState([]);
  const [skippedReviewIds, setSkippedReviewIds] = useState(() => {
    try {
      const saved = sessionStorage.getItem('foodly_skipped_reviews');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      const token = localStorage.getItem('access_token');
      const refresh = localStorage.getItem('refresh_token');
      if (!saved || (!token && !refresh)) {
        localStorage.removeItem('user');
        return null;
      }
      return JSON.parse(saved);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const onAuthExpired = () => setUser(null);
    window.addEventListener('foodly:auth-expired', onAuthExpired);
    return () => window.removeEventListener('foodly:auth-expired', onAuthExpired);
  }, []);

  const formatOrders = (data) =>
    data.map((o) => ({
      dbId: o.id,
      id: o.order_code,
      restaurantName: o.restaurant_name || 'Foodly Kitchen',
      date: new Date(o.created_at).toLocaleDateString(),
      rawStatus: o.status,
      status:
        o.status === 'confirmed'
          ? 'Confirmed • Preparing Your Order'
          : o.status_label || o.status,
      paymentMethod: o.payment_method,
      paymentStatus: o.payment_status || (o.payment_method === 'online' ? 'paid' : 'unpaid'),
      estimatedPrepMinutes: o.estimated_prep_minutes || null,
      riderArrivedAtRestaurant: Boolean(o.rider_arrived_at_restaurant),
      riderUsername: o.rider_username || null,
      isReviewed: Boolean(o.is_reviewed),
      reviewRating: o.review_rating || null,
      total: Number(o.total_amount).toFixed(2),
      itemsSummary: o.items
        .map((i) => `${i.quantity}x ${i.dish_name}`)
        .join(', '),
      address: o.delivery_address,
    }));

  const refreshOrders = async () => {
    if (!user) return;
    setRefreshingOrders(true);
    try {
      const data = await getMyOrders();
      if (Array.isArray(data)) {
        setOrders(formatOrders(data));
      }
    } catch {
      // Ignore transient error
    } finally {
      setRefreshingOrders(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    getPublicRestaurants()
      .then((data) => {
        if (cancelled || !Array.isArray(data)) return;
        const merged = mergeStorefrontRestaurants(data);
        setRestaurants(merged);
        const hash = (window.location.hash || '').replace(/^#\/?/, '').toLowerCase();
        if (hash.startsWith('restaurant/')) {
          const slug = hash.replace('restaurant/', '');
          const found = merged.find((r) => r.id.toLowerCase() === slug);
          if (found) setSelectedRestaurant(found);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }
    let cancelled = false;
    getMyOrders()
      .then((data) => {
        if (cancelled || !Array.isArray(data)) return;
        setOrders(formatOrders(data));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleCancelOrder = async (dbId) => {
    if (!dbId) return;
    try {
      await cancelOrder(dbId);
      setOrders((prev) => prev.filter((o) => o.dbId !== dbId));
    } catch {
      // Ignore if already removed
    }
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cartItems
    .reduce((sum, item) => sum + item.price * item.qty, 0)
    .toFixed(2);

  const handleAddToCart = (dish) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === dish.id);
      if (existing) {
        return prev.map((item) =>
          item.id === dish.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...dish, qty: 1 }];
    });
  };

  const handleUpdateQty = (dishId, nextQty) => {
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.id !== dishId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.id === dishId ? { ...item, qty: nextQty } : item))
    );
  };

  const handleNavChange = (nav) => {
    setActiveNav(nav);
    setSelectedRestaurant(null);
    setProfileMode('closed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = () => {
    logoutUser();
    setUser(null);
    setProfileMode('closed');
  };

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  useEffect(() => {
    let targetHash = '#/';
    if (view === 'reset-password') {
    return (
      <ResetPassword
        uid={resetParams?.uid || ''}
        token={resetParams?.token || ''}
        onBackToLogin={() => {
          setResetParams(null);
          setView('login');
        }}
        onBackHome={() => {
          setResetParams(null);
          setView('home');
        }}
      />
    );
  }

  if (view === 'login') {
      targetHash = '#/login';
    } else if (view === 'signup') {
      targetHash = '#/signup';
    } else if (view === 'restaurant-portal') {
      targetHash = '#/restaurant-portal';
    } else if (view === 'rider-portal') {
      targetHash = '#/rider-portal';
    } else if (view === 'payment-success' || view === 'payment-failed' || view === 'reset-password') {
      return;
    } else if (profileMode === 'expanded' && user) {
      targetHash = '#/profile';
    } else if (selectedRestaurant) {
      targetHash = `#/restaurant/${selectedRestaurant.id}`;
    } else if (activeNav !== 'Home') {
      targetHash = `#/${activeNav.toLowerCase()}`;
    } else {
      // Don't wipe a restaurant hash while we're still waiting for the API
      // to load DB restaurants (selectedRestaurant will be set once it loads).
      const currentSlug = (window.location.hash || '').replace(/^#\/?/, '').toLowerCase();
      if (currentSlug.startsWith('restaurant/')) return;
    }
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }, [view, activeNav, selectedRestaurant, profileMode, user]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute(restaurants);
      setView(next.view);
      setActiveNav(next.activeNav);
      setSelectedRestaurant(next.restaurant);
      setProfileMode(next.profileMode);
      if (next.view === 'payment-success' || next.view === 'payment-failed') {
        setPaymentData({
          orderCode: next.paymentOrderCode || '',
          extra: next.paymentExtra || '',
        });
      } else {
        setPaymentData(null);
      }
      if (next.view === 'reset-password') {
        setResetParams({ uid: next.resetUid || '', token: next.resetToken || '' });
      } else {
        setResetParams(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [restaurants]);

  if (view === 'reset-password') {
    return (
      <ResetPassword
        uid={resetParams?.uid || ''}
        token={resetParams?.token || ''}
        onBackToLogin={() => {
          setResetParams(null);
          setView('login');
        }}
        onBackHome={() => {
          setResetParams(null);
          setView('home');
        }}
      />
    );
  }

  if (view === 'login') {
    return (
      <Login
        onSwitchToSignUp={() => setView('signup')}
        onBackHome={() => setView('home')}
        onSuccess={(userData) => {
          setUser(userData);
          setView('home');
        }}
      />
    );
  }

  if (view === 'signup') {
    return (
      <SignUp
        onSwitchToLogin={() => setView('login')}
        onBackHome={() => setView('home')}
        onSuccess={(userData) => {
          setUser(userData);
          setView('home');
        }}
      />
    );
  }

  if (view === 'restaurant-portal' || user?.role === 'RESTAURANT') {
    return (
      <RestaurantPortal
        user={user}
        onAuthSuccess={(userData) => setUser(userData)}
        onSignOut={handleSignOut}
        onBackHome={() => setView('home')}
      />
    );
  }

  if (view === 'rider-portal' || user?.role === 'RIDER') {
    return (
      <RiderPortal
        user={user}
        onAuthSuccess={(userData) => setUser(userData)}
        onSignOut={handleSignOut}
        onBackHome={() => setView('home')}
      />
    );
  }

  if (view === 'payment-success' || view === 'payment-failed') {
    return (
      <PaymentResultPage
        success={view === 'payment-success'}
        orderCode={paymentData?.orderCode || ''}
        amount={view === 'payment-success' ? paymentData?.extra : undefined}
        reason={view === 'payment-failed' ? paymentData?.extra : undefined}
        onBackHome={() => {
          setView('home');
          setPaymentData(null);
          window.location.hash = '#/';
        }}
      />
    );
  }


  return (
    <div className="min-h-screen bg-white text-[#111111]">
      {/* Top Navbar + Hero */}
      <div className="hero-gradient">
        <Navbar
          activeNav={activeNav}
          onNavChange={handleNavChange}
          onSelectCategory={(catId) => {
            setSelectedRestaurant(null);
            setSelectedCategory(catId);
          }}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSelectedRestaurant(null);
            setSearchQuery(q);
          }}
          cartCount={cartCount}
          onCartClick={() => setShowCart(true)}
          onSignInClick={() => setView('login')}
          user={user}
          onSignOut={handleSignOut}
          onProfileClick={() => setProfileMode('minimized')}
        />
        {activeNav === 'Home' && !selectedRestaurant && profileMode !== 'expanded' && (
          <Hero
            onFindRestaurant={(addr) => {
              setDeliveryAddress(addr);
              document
                .getElementById('restaurants')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />
        )}
      </div>

      {/* Main Content */}
      <main>
        {profileMode === 'expanded' && user ? (
          <Profile
            mode="expanded"
            user={user}
            orders={orders}
            defaultAddress={deliveryAddress}
            onExpand={() => setProfileMode('expanded')}
            onMinimize={() => setProfileMode('minimized')}
            onClose={() => setProfileMode('closed')}
            onUpdateUser={handleUpdateUser}
            onSignOut={handleSignOut}
            onCancelOrder={handleCancelOrder}
            onOrderReviewed={(dbId, rating) =>
              setOrders((prev) =>
                prev.map((o) =>
                  o.dbId === dbId
                    ? { ...o, isReviewed: true, reviewRating: rating }
                    : o
                )
              )
            }
          />
        ) : selectedRestaurant ? (
          <RestaurantMenu
            restaurant={selectedRestaurant}
            cartItems={cartItems}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
            onBack={() => setSelectedRestaurant(null)}
            onOpenCart={() => setShowCart(true)}
          />
        ) : activeNav === 'Menu' ? (
          <MenuPage
            restaurants={restaurants}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            cartItems={cartItems}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
          />
        ) : activeNav === 'Restaurants' ? (
          <RestaurantsPage
            restaurants={restaurants}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectRestaurant={(rest) => {
              setSelectedRestaurant(rest);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : activeNav === 'About' ? (
          <AboutPage
            onExploreRestaurants={() => {
              setActiveNav('Restaurants');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <>
            <PopularCategories
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              searchQuery={searchQuery}
            />
            <FeaturedRestaurants
              restaurants={restaurants}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              onClearFilter={() => {
                setSelectedCategory(null);
                setSearchQuery('');
              }}
              onSelectRestaurant={(rest) => {
                setSelectedRestaurant(rest);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <HomeSections
              onSignUpClick={() => setView('signup')}
              onRestaurantPortalClick={() => setView('restaurant-portal')}
            />
          </>
        )}
      </main>

      <Footer
        onNavChange={handleNavChange}
        onSignInClick={() => setView('login')}
        onRestaurantPortalClick={() => setView('restaurant-portal')}
        onRiderPortalClick={() => setView('rider-portal')}
      />

      {/* Floating Order Tracker Button (Only visible when user has an active order) */}
      {orders.some((o) => o.rawStatus !== 'delivered') && (
        <button
          type="button"
          onClick={() => {
            setShowTracker(true);
            refreshOrders();
          }}
          aria-label="Track active order"
          className="fixed bottom-6 right-6 z-40 group inline-flex items-center gap-2.5 bg-[#111111] hover:bg-[#DF1111] text-white pl-3.5 pr-4 py-3 rounded-full shadow-[0_12px_30px_rgba(0,0,0,0.28)] transition-all duration-200 hover:scale-105 cursor-pointer"
        >
          <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-[#DF1111] group-hover:bg-white/20">
            <span className="absolute inset-0 rounded-full bg-[#DF1111] animate-ping opacity-60" />
            <Package className="relative w-4 h-4 text-white" />
          </span>
          <span className="text-xs sm:text-sm font-semibold tracking-tight">
            Track Order ({orders.filter((o) => o.rawStatus !== 'delivered').length})
          </span>
        </button>
      )}

      {/* Quick Order Tracker Modal */}
      {showTracker && (
        <OrderTrackerModal
          orders={orders}
          user={user}
          refreshing={refreshingOrders}
          onRefresh={refreshOrders}
          onClose={() => setShowTracker(false)}
        />
      )}

      {/* First-Visit Offer Flash Card */}
      {showOffer && (
        <OfferFlashCard
          onClose={() => {
            sessionStorage.setItem('foodly_offer_seen', '1');
            setShowOffer(false);
          }}
          onOrderNow={(code) => {
            sessionStorage.setItem('foodly_offer_seen', '1');
            if (code) setPromoCode(code);
            setShowOffer(false);
            handleNavChange('Menu');
          }}
        />
      )}

      {/* Cart Drawer */}
      {showCart && (
        <CartDrawer
          user={user}
          cartItems={cartItems}
          promoCode={promoCode}
          onApplyPromo={setPromoCode}
          onClose={() => setShowCart(false)}
          onUpdateQty={handleUpdateQty}
          onClearCart={() => {
            setCartItems([]);
            setPromoCode('');
          }}
          onProceedToCheckout={() => {
            setShowCart(false);
            if (!user) {
              setView('login');
              return;
            }
            setShowCheckout(true);
          }}
          onExploreMenu={() => {
            setShowCart(false);
            handleNavChange('Menu');
          }}
        />
      )}

      {/* Checkout Modal (COD + Online Payment) */}
      {showCheckout && (
        <Checkout
          user={user}
          cartItems={cartItems}
          initialAddress={deliveryAddress}
          promoCode={promoCode}
          onApplyPromo={setPromoCode}
          onSignInClick={() => {
            setShowCheckout(false);
            setView('login');
          }}
          onClose={() => setShowCheckout(false)}
          onOrderPlaced={(newOrder) => {
            if (newOrder) {
              setOrders((prev) => [newOrder, ...prev]);
            }
            setCartItems([]);
            setPromoCode('');
          }}
          onOrderCancelled={(dbId) => {
            setOrders((prev) => prev.filter((o) => o.dbId !== dbId));
          }}
        />
      )}

      {/* Auto Review Pop-up for Newly Delivered Orders */}
      {(() => {
        if (!user || user.role !== 'CUSTOMER' || showCheckout || showCart) return null;
        const pendingReviewOrder = orders.find(
          (o) =>
            o.rawStatus === 'delivered' &&
            !o.isReviewed &&
            o.dbId &&
            !skippedReviewIds.includes(o.dbId)
        );
        if (!pendingReviewOrder) return null;
        return (
          <ReviewOrderModal
            order={pendingReviewOrder}
            onSkip={() => {
              setSkippedReviewIds((prev) => {
                const next = [...new Set([...prev, pendingReviewOrder.dbId])];
                try {
                  sessionStorage.setItem('foodly_skipped_reviews', JSON.stringify(next));
                } catch {
                  // ignore storage error
                }
                return next;
              });
            }}
            onSubmitted={(dbId, rating) => {
              setOrders((prev) =>
                prev.map((o) =>
                  o.dbId === dbId ? { ...o, isReviewed: true, reviewRating: rating } : o
                )
              );
            }}
          />
        );
      })()}

      {/* Minimized Profile Window */}
      {profileMode === 'minimized' && user && (
        <Profile
          mode="minimized"
          user={user}
          orders={orders}
          defaultAddress={deliveryAddress}
          onExpand={() => {
            setProfileMode('expanded');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onMinimize={() => setProfileMode('minimized')}
          onClose={() => setProfileMode('closed')}
          onUpdateUser={handleUpdateUser}
          onSignOut={handleSignOut}
        />
      )}
    </div>
  );
}
