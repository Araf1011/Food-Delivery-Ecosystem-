import { Minus, Plus, Search } from 'lucide-react';
import { RESTAURANTS } from '../data/restaurants';

const CATEGORY_TABS = [
  { id: null, label: 'All' },
  { id: 'burger', label: 'Burger' },
  { id: 'pizza', label: 'Pizza' },
  { id: 'chicken', label: 'Chicken' },
  { id: 'noodles', label: 'Noodles' },
  { id: 'sandwich', label: 'Sandwich' },
  { id: 'dessert', label: 'Dessert' },
  { id: 'coffee', label: 'Coffee' },
  { id: 'healthy', label: 'Healthy' },
];

export default function MenuPage({
  restaurants = RESTAURANTS,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  cartItems,
  onAddToCart,
  onUpdateQty,
}) {
  const query = searchQuery.trim().toLowerCase();

  const allDishes = restaurants.flatMap((restaurant) =>
    restaurant.menu.map((dish) => ({
      ...dish,
      restaurantName: restaurant.name,
      categories: dish.category
        ? Array.from(new Set([...restaurant.categories, dish.category]))
        : restaurant.categories,
    }))
  );

  const filteredDishes = allDishes.filter((dish) => {
    const matchesCategory =
      !selectedCategory || dish.categories.includes(selectedCategory);
    const matchesQuery =
      !query ||
      dish.name.toLowerCase().includes(query) ||
      dish.restaurantName.toLowerCase().includes(query) ||
      dish.description.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  const getQty = (id) => {
    const found = cartItems.find((item) => item.id === id);
    return found ? found.qty : 0;
  };

  return (
    <section className="min-h-[calc(100vh-5rem)] bg-[#FAFAFA] py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-7">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              Explore Our Menu
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Browse freshly prepared dishes from Foodly partner kitchens
            </p>
          </div>

          <div className="flex items-center bg-white border border-stone-200 rounded-full px-4 py-2.5 w-full md:w-72 shadow-2xs">
            <Search className="w-4 h-4 text-stone-400 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search dishes or kitchens..."
              className="w-full bg-transparent text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => onSelectCategory(tab.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#DF1111] text-white shadow-xs'
                    : 'bg-white border border-stone-200 text-stone-600 hover:border-stone-300 hover:text-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Dishes Grid */}
        {filteredDishes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200/80 p-12 text-center">
            <p className="text-sm text-stone-500">
              No dishes match your current filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDishes.map((dish) => {
              const qty = getQty(dish.id);
              return (
                <div
                  key={dish.id}
                  className={`bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col justify-between ${
                    !dish.available ? 'opacity-65' : ''
                  }`}
                >
                  <div>
                    <div className="h-44 w-full bg-stone-100 overflow-hidden relative">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="w-full h-full object-cover"
                      />
                      {!dish.available && (
                        <span className="absolute top-3 right-3 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-stone-900/80 text-white">
                          Sold Out
                        </span>
                      )}
                    </div>
                    <div className="p-5">
                      <p className="text-[11px] font-semibold text-[#DF1111] uppercase tracking-wider">
                        {dish.restaurantName}
                      </p>
                      <h2 className="text-base font-bold text-[#111111] mt-1">
                        {dish.name}
                      </h2>
                      <p className="text-xs text-stone-500 mt-1.5 line-clamp-2 leading-relaxed">
                        {dish.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 flex items-center justify-between gap-3">
                    <span className="text-base font-extrabold text-[#111111]">
                      ৳{dish.price.toFixed(2)}
                    </span>

                    {dish.available &&
                      (qty === 0 ? (
                        <button
                          type="button"
                          onClick={() =>
                            onAddToCart({
                              id: dish.id,
                              name: dish.name,
                              price: dish.price,
                              image: dish.image,
                              restaurantName: dish.restaurantName,
                            })
                          }
                          className="inline-flex items-center gap-1.5 bg-[#DF1111] hover:bg-[#C50E0E] text-white text-xs font-semibold px-4 py-2 rounded-lg transition cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Cart</span>
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-2 bg-stone-100 rounded-lg p-1">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(dish.id, qty - 1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 rounded-md bg-white hover:bg-stone-50 flex items-center justify-center text-stone-700 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold min-w-[18px] text-center">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(dish.id, qty + 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 rounded-md bg-[#DF1111] hover:bg-[#C50E0E] flex items-center justify-center text-white cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
