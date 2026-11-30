import { Banknote, Bike, Clock, ShieldCheck, Store } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Clock,
    title: 'Lightning-Fast Delivery',
    description:
      'Hot meals delivered from local kitchens to your doorstep in 20–30 minutes on average.',
  },
  {
    icon: Banknote,
    title: 'Cash on Delivery & Online Pay',
    description:
      'Pay in cash when your order arrives at your door, or check out online with zero hassle.',
  },
  {
    icon: Store,
    title: '1,000+ Partner Kitchens',
    description:
      'From neighborhood burger joints to healthy bowl bars, every restaurant is verified for quality.',
  },
  {
    icon: Bike,
    title: 'Dedicated Rider Network',
    description:
      'Real-time dispatch connects your order to the nearest available rider for fresh delivery.',
  },
];

export default function AboutPage({ onExploreRestaurants }) {
  return (
    <section className="min-h-[calc(100vh-5rem)] bg-white">
      {/* Hero Banner */}
      <div className="hero-gradient py-14 sm:py-20 border-b border-stone-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 text-center space-y-5">
          <span className="inline-flex items-center gap-2 bg-white border border-stone-200/80 rounded-full px-4 py-1.5 text-xs font-semibold text-[#8E2424] shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-[#DF1111]" />
            About Foodly
          </span>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#111111] tracking-tight leading-tight">
            Bringing Fresh, Memorable Meals
            <br className="hidden sm:inline" /> Closer to Every Doorstep
          </h1>

          <p className="text-sm sm:text-base text-stone-600 max-w-2xl mx-auto leading-relaxed">
            Foodly is a complete food delivery ecosystem connecting hungry
            customers, local restaurants, and reliable riders—with flexible
            Cash on Delivery and instant online ordering.
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={onExploreRestaurants}
              className="bg-[#DF1111] hover:bg-[#C50E0E] text-white text-sm font-semibold px-7 py-3.5 rounded-xl shadow-[0_4px_14px_rgba(223,17,17,0.25)] transition cursor-pointer"
            >
              Explore Restaurants
            </button>
          </div>
        </div>
      </div>

      {/* Highlights Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-[#FAFAFA] border border-stone-200/80 rounded-2xl p-6 sm:p-7 flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-red-50 text-[#DF1111] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#111111]">
                    {item.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
