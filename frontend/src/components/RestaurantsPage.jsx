import { useState } from 'react';
import { Clock, Search, Star, ArrowRight } from 'lucide-react';
import { RESTAURANTS } from '../data/restaurants';

export default function RestaurantsPage({
  restaurants = RESTAURANTS,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onSelectRestaurant,
}) {
  const [freeDeliveryOnly, setFreeDeliveryOnly] = useState(false);
  const query = searchQuery.trim().toLowerCase();

  const filtered = restaurants.filter((rest) => {
    const matchesCategory =
      !selectedCategory || rest.categories.includes(selectedCategory);
    const matchesFree = !freeDeliveryOnly || rest.deliveryFee === 0;
    const matchesQuery =
      !query ||
      rest.name.toLowerCase().includes(query) ||
      rest.tags.some((t) => t.toLowerCase().includes(query));
    return matchesCategory && matchesFree && matchesQuery;
  });

  return (
    <section className="min-h-[calc(100vh-5rem)] bg-[#FAFAFA] py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-7">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              All Restaurants
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Discover top-rated kitchens delivering straight to your doorstep
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setFreeDeliveryOnly((prev) => !prev)}
              className={`px-4 py-2.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                freeDeliveryOnly
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-stone-300'
              }`}
            >
              Free Delivery Only
            </button>

            <div className="flex items-center bg-white border border-stone-200 rounded-full px-4 py-2.5 w-full sm:w-64 shadow-2xs">
              <Search className="w-4 h-4 text-stone-400 mr-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search restaurants..."
                className="w-full bg-transparent text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Active Filter Notice */}
        {selectedCategory && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-500">Filtered by:</span>
            <button
              type="button"
              onClick={() => onSelectCategory(null)}
              className="text-xs font-semibold text-[#DF1111] bg-red-50 px-3 py-1 rounded-full cursor-pointer"
            >
              {selectedCategory} &times;
            </button>
          </div>
        )}

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200/80 p-12 text-center">
            <p className="text-sm text-stone-500">
              No restaurants match your filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((restaurant) => (
              <button
                key={restaurant.id}
                type="button"
                onClick={() => onSelectRestaurant(restaurant)}
                className="group text-left bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_32px_rgba(0,0,0,0.07)] hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col"
              >
                <div className="relative h-48 w-full overflow-hidden bg-stone-100">
                  <img
                    src={restaurant.image}
                    alt={restaurant.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-xs ${
                        restaurant.deliveryFee === 0
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white/95 text-stone-800'
                      }`}
                    >
                      {restaurant.deliveryFee === 0
                        ? 'Free Delivery'
                        : `৳${restaurant.deliveryFee.toFixed(2)} Delivery`}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-bold text-stone-800">
                      {restaurant.rating}
                    </span>
                    <span className="text-[11px] text-stone-400">
                      ({restaurant.reviews})
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[#111111] group-hover:text-[#DF1111] transition-colors">
                        {restaurant.name}
                      </h2>
                      <ArrowRight className="w-4 h-4 text-stone-300 group-hover:text-[#DF1111] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {restaurant.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] font-medium text-stone-600 bg-stone-100 px-2.5 py-0.5 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                    <span className="inline-flex items-center gap-1.5 font-medium text-stone-700">
                      <Clock className="w-3.5 h-3.5 text-stone-400" />
                      {restaurant.deliveryTime}
                    </span>
                    <span className="font-semibold text-[#DF1111]">
                      View Menu
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
