import { useState } from 'react';
import { Bike, Star, Store, X } from 'lucide-react';
import { submitRestaurantReview } from '../services/restaurantService';

const RESTAURANT_QUICK_TAGS = [
  'Fresh & hot food',
  'Great taste',
  'Good portion size',
  'Well packaged',
];

const RIDER_QUICK_TAGS = [
  'Rider behavior was good',
  'Food reached safely',
  'Fast delivery',
  'Polite & helpful',
];

export default function ReviewOrderModal({
  order,
  onSkip,
  onSubmitted,
}) {
  const [restaurantRating, setRestaurantRating] = useState(5);
  const [restaurantTags, setRestaurantTags] = useState([]);
  const [restaurantComment, setRestaurantComment] = useState('');

  const [riderRating, setRiderRating] = useState(5);
  const [riderTags, setRiderTags] = useState([]);
  const [riderComment, setRiderComment] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!order) return null;

  const toggleTag = (list, setList, tag) => {
    setList(list.includes(tag) ? list.filter((t) => t !== tag) : [...list, tag]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await submitRestaurantReview({
        order_id: order.dbId,
        rating: restaurantRating,
        restaurant_tags: restaurantTags,
        comment: restaurantComment.trim(),
        rider_rating: riderRating,
        rider_tags: riderTags,
        rider_comment: riderComment.trim(),
      });
      onSubmitted?.(order.dbId, restaurantRating);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Could not submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      onClick={onSkip}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-stone-200 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#FFFDF8] border-b border-stone-200 flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              Order Delivered!
            </span>
            <h3 className="text-lg font-extrabold text-[#111111] mt-2">
              How was your order #{order.id}?
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              {order.restaurantName || 'Restaurant'} &middot; {order.itemsSummary}
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip review"
            className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Restaurant & Food Review */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-[#111111] flex items-center gap-2">
                <Store className="w-4 h-4 text-[#DF1111]" />
                <span>Rate Food &amp; {order.restaurantName || 'Restaurant'}</span>
              </h4>
              <span className="text-xs font-bold text-amber-600">{restaurantRating}/5</span>
            </div>

            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRestaurantRating(star)}
                  className="p-1 cursor-pointer transition hover:scale-110"
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= restaurantRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-stone-300'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {RESTAURANT_QUICK_TAGS.map((tag) => {
                const active = restaurantTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(restaurantTags, setRestaurantTags, tag)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition cursor-pointer ${
                      active
                        ? 'bg-[#DF1111] text-white border-[#DF1111]'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <textarea
              rows={2}
              value={restaurantComment}
              onChange={(e) => setRestaurantComment(e.target.value)}
              placeholder="Write a custom review about the food (optional)..."
              className="w-full bg-white border border-stone-200 rounded-xl p-3 text-xs sm:text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-stone-400"
            />
          </div>

          <div className="border-t border-stone-200/80" />

          {/* Rider Review */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-[#111111] flex items-center gap-2">
                <Bike className="w-4 h-4 text-[#DF1111]" />
                <span>
                  Rate Delivery Rider{order.riderUsername ? ` (${order.riderUsername})` : ''}
                </span>
              </h4>
              <span className="text-xs font-bold text-amber-600">{riderRating}/5</span>
            </div>

            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRiderRating(star)}
                  className="p-1 cursor-pointer transition hover:scale-110"
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= riderRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-stone-300'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {RIDER_QUICK_TAGS.map((tag) => {
                const active = riderTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(riderTags, setRiderTags, tag)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition cursor-pointer ${
                      active
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <textarea
              rows={2}
              value={riderComment}
              onChange={(e) => setRiderComment(e.target.value)}
              placeholder="Write a custom review about the rider (optional)..."
              className="w-full bg-white border border-stone-200 rounded-xl p-3 text-xs sm:text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-stone-400"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onSkip}
              className="flex-1 py-3 rounded-xl border border-stone-200 hover:border-stone-300 text-xs sm:text-sm font-semibold text-stone-700 hover:bg-stone-50 transition cursor-pointer"
            >
              Skip for Now
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 rounded-xl bg-[#DF1111] hover:bg-[#C50E0E] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-[0_4px_14px_rgba(223,17,17,0.25)] transition cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
