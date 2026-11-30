import {
  ArrowRight,
  Banknote,
  Bike,
  Clock,
  MapPin,
  Star,
  Store,
  UtensilsCrossed,
} from 'lucide-react';

const STEPS = [
  {
    step: '01',
    icon: MapPin,
    title: 'Set Your Location',
    description:
      'Enter your delivery address or tap Locate Me to discover top kitchens nearby.',
  },
  {
    step: '02',
    icon: UtensilsCrossed,
    title: 'Choose Your Meal',
    description:
      'Browse menus by category, customize your order, and add favorites to your bag.',
  },
  {
    step: '03',
    icon: Banknote,
    title: 'Fast Delivery & Easy Pay',
    description:
      'Pay with Cash on Delivery at your doorstep or check out online in seconds.',
  },
];

const REVIEWS = [
  {
    name: 'Nusrat Jahan',
    role: 'Verified Customer',
    rating: 5,
    quote:
      'My ramen arrived steaming hot in 22 minutes! Having Cash on Delivery makes ordering super convenient.',
  },
  {
    name: 'Tanvir Ahmed',
    role: 'Regular Foodie',
    rating: 5,
    quote:
      'The Locate Me button nailed my street immediately, and the Green Bowl salads are always fresh.',
  },
  {
    name: 'Sadia Karim',
    role: 'Verified Customer',
    rating: 5,
    quote:
      'Cleanest food app I have used. Switching between categories and checking out takes less than a minute.',
  },
];

export default function HomeSections({ onSignUpClick, onRestaurantPortalClick }) {
  return (
    <>
      {/* 1. How It Works */}
      <section className="bg-white py-14 sm:py-16 border-t border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#DF1111]">
              Simple &amp; Fast
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight mt-1.5">
              How Foodly Works
            </h2>
            <p className="text-sm text-stone-500 mt-2">
              From craving to doorstep in three effortless steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-[#FFFDF8] border border-stone-200/80 rounded-2xl p-6 sm:p-7 relative overflow-hidden"
                >
                  <span className="text-4xl font-extrabold text-stone-200/80 absolute top-4 right-5 select-none">
                    {item.step}
                  </span>
                  <div className="w-11 h-11 rounded-xl bg-red-50 text-[#DF1111] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Customer Reviews & Trust Stats */}
      <section className="bg-[#FAFAFA] py-14 sm:py-16 border-t border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#DF1111]">
                Loved by Foodies
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight mt-1">
                What Our Customers Say
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm">
              <div className="flex items-center gap-1.5 font-semibold text-stone-800">
                <Clock className="w-4 h-4 text-[#DF1111]" />
                <span>20–30 min Avg. Delivery</span>
              </div>
              <div className="flex items-center gap-1.5 font-semibold text-stone-800">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>4.9/5 Customer Rating</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REVIEWS.map((review) => (
              <div
                key={review.name}
                className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-stone-100">
                  <p className="text-sm font-bold text-[#111111]">
                    {review.name}
                  </p>
                  <p className="text-[11px] text-stone-400">{review.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Partner With Foodly (Restaurant & Rider CTA) */}
      <section className="bg-white py-14 sm:py-16 border-t border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Restaurant Partner */}
            <div className="bg-[#FFF9F0] border border-amber-200/60 rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="w-11 h-11 rounded-xl bg-white border border-amber-200/70 text-[#DF1111] flex items-center justify-center shadow-2xs">
                  <Store className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-extrabold text-[#111111]">
                  Partner Your Restaurant
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Reach thousands of hungry customers nearby, manage orders
                  live from the Restaurant Portal, and grow your daily revenue.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={onRestaurantPortalClick}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#DF1111] hover:underline cursor-pointer"
                >
                  <span>Join as a Restaurant Partner</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Rider Partner */}
            <div className="bg-[#FFF5F5] border border-red-200/60 rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="w-11 h-11 rounded-xl bg-white border border-red-200/70 text-[#DF1111] flex items-center justify-center shadow-2xs">
                  <Bike className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-extrabold text-[#111111]">
                  Deliver With Foodly
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Earn on your own schedule with flexible shifts, instant route
                  navigation, and transparent COD &amp; payout tracking.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={onSignUpClick}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#DF1111] hover:underline cursor-pointer"
                >
                  <span>Become a Rider</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
