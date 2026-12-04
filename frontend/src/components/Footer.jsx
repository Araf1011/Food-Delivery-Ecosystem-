import { Mail, MapPin, Phone } from 'lucide-react';

export default function Footer({
  onNavChange,
  onSignInClick,
  onRestaurantPortalClick,
  onRiderPortalClick,
}) {
  return (
    <footer className="bg-[#141414] text-stone-300 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#DF1111] flex items-center justify-center">
                <span className="w-3.5 h-3.5 rounded-full border-2 border-white/95 block" />
              </span>
              <span className="text-[17px] font-bold tracking-[0.06em] text-white">
                FOODLY
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed max-w-xs">
              Hot meals, quick bites &amp; memorable flavor delivered fast to
              your doorstep—with Cash on Delivery &amp; online payment.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3.5">
              Explore
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              {['Home', 'Menu', 'Restaurants', 'About'].map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => onNavChange(item)}
                    className="text-stone-400 hover:text-white transition cursor-pointer"
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Ecosystem */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3.5">
              Portals
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <button
                  type="button"
                  onClick={onSignInClick}
                  className="text-stone-400 hover:text-white transition cursor-pointer"
                >
                  Customer Sign In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onRestaurantPortalClick}
                  className="text-stone-400 hover:text-white transition cursor-pointer"
                >
                  Restaurant Partner Portal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onRiderPortalClick}
                  className="text-stone-400 hover:text-white transition cursor-pointer"
                >
                  Rider Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3.5">
              Contact
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-stone-400">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#DF1111] shrink-0" />
                <span>Chattogram, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#DF1111] shrink-0" />
                <span>support@foodly.app</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#DF1111] shrink-0" />
                <span>+880 1700-000000</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <p>&copy; {new Date().getFullYear()} Foodly. All rights reserved.</p>
          <p>Cash on Delivery &amp; Online Ordering Ecosystem</p>
        </div>
      </div>
    </footer>
  );
}
