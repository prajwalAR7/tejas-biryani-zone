import React, { useMemo } from 'react';
import { Heart, Eye, ShoppingBag, Star, Flame, Leaf } from 'lucide-react';
import { resolveDishImage } from '../data/dishImages';

const DEFAULT_VISIBLE = 8;

function DishCard({ item, isFavorite, onToggleFavorite, onQuickView, onAddToCart }) {
  const defaultVariant = item.variants && item.variants.length > 0 ? item.variants[0] : null;
  const price = defaultVariant ? Number(defaultVariant.price) : Number(item.basePrice || 0);
  const variantLabel = defaultVariant ? defaultVariant.variantName : 'Regular';
  const dishImg = resolveDishImage(item);

  return (
    <article
      className={`group relative flex flex-col items-center rounded-2xl border bg-white px-5 pb-6 pt-5 text-center transition-all duration-300 ${
        item.available
          ? 'border-gray-100 hover:border-red-100 hover:shadow-[0_18px_40px_rgba(0,0,0,0.08)]'
          : 'border-gray-100 opacity-65'
      }`}
    >
      {/* Top Row: Veg dot & Favorite Heart */}
      <div className="flex w-full items-center justify-between mb-1">
        <span
          className={`inline-flex h-4 w-4 items-center justify-center rounded-sm border ${
            item.veg ? 'border-emerald-600 text-emerald-600' : 'border-[#D61C1C] text-[#D61C1C]'
          }`}
          title={item.veg ? 'Vegetarian' : 'Non-Vegetarian'}
        >
          {item.veg ? <Leaf className="h-2.5 w-2.5" /> : <Flame className="h-2.5 w-2.5" />}
        </span>

        <button
          type="button"
          onClick={() => onToggleFavorite(item.id)}
          className={`flex h-7 w-7 items-center justify-center rounded-full transition-transform hover:scale-110 cursor-pointer ${
            isFavorite ? 'text-[#F5A623]' : 'text-gray-300 hover:text-[#F5A623]'
          }`}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Centered Dish Visual */}
      <button
        type="button"
        onClick={() => onQuickView(item)}
        className="relative mb-4 flex h-36 w-full items-center justify-center transition-transform duration-300 group-hover:scale-105 cursor-pointer"
      >
        {dishImg.mode === 'studio' ? (
          <img
            src={dishImg.src}
            alt={item.name}
            loading="lazy"
            className="h-36 w-36 object-contain mix-blend-multiply"
          />
        ) : dishImg.mode === 'bowl' ? (
          <div className="h-36 w-36 overflow-hidden rounded-full bg-[#1C1714] p-1 shadow-[0_12px_26px_rgba(0,0,0,0.2)]">
            <img
              src={dishImg.src}
              alt={item.name}
              loading="lazy"
              className="h-full w-full rounded-full object-cover object-center scale-[1.04]"
            />
          </div>
        ) : (
          <div className="h-36 w-36 overflow-hidden rounded-full shadow-[0_12px_26px_rgba(0,0,0,0.16)] ring-4 ring-white">
            <img
              src={dishImg.src}
              alt={item.name}
              loading="lazy"
              className="h-full w-full object-cover object-[70%_55%]"
            />
          </div>
        )}
        {!item.available && (
          <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/75 text-[11px] font-bold uppercase tracking-wider text-[#D61C1C]">
            Sold Out
          </span>
        )}
      </button>

      {/* 5-Star Rating */}
      <div className="flex items-center justify-center gap-0.5 text-[#F5A623] mb-1.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star key={s} className="h-3 w-3 fill-current" />
        ))}
      </div>

      {/* Title */}
      <h3 className="font-dish text-[18px] font-bold text-[#141414] leading-snug line-clamp-2 min-h-[2.8rem] flex items-center justify-center">
        {item.name}
      </h3>

      {/* Description */}
      <p className="mt-1.5 text-[11px] leading-relaxed text-[#6B7280] line-clamp-2 min-h-[2.2rem] px-1">
        {item.description}
      </p>

      {/* Price */}
      <div className="mt-2.5 text-[15px] font-extrabold text-[#D61C1C]">
        ₹{price.toFixed(2)}
        {defaultVariant && (
          <span className="ml-1 text-[10px] font-medium text-[#9CA3AF]">
            / {variantLabel}
          </span>
        )}
      </div>

      {/* Bottom Action Buttons */}
      <div className="mt-4 flex items-center justify-center gap-2.5 w-full">
        <button
          type="button"
          onClick={() => onQuickView(item)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-[#555] transition-all duration-200 group-hover:bg-[#D61C1C] group-hover:text-white cursor-pointer"
          title="Quick view & choose portion/spice"
          aria-label={`Quick view ${item.name}`}
        >
          <Eye className="h-4 w-4" />
        </button>

        <button
          type="button"
          disabled={!item.available}
          onClick={() =>
            onAddToCart({
              menuItemId: item.id,
              itemName: item.name,
              variantName: variantLabel,
              unitPrice: price,
              quantity: 1,
              spicePreference: item.spiceLevel || 'MEDIUM',
              isTestItem: Boolean(item.testItem),
            })
          }
          className={`inline-flex h-9 flex-1 max-w-[140px] items-center justify-center gap-1.5 rounded-full border text-[12px] font-semibold transition-all duration-200 ${
            item.available
              ? 'border-gray-200 bg-white text-[#141414] group-hover:border-[#141414] group-hover:bg-[#141414] group-hover:text-white active:scale-95 cursor-pointer'
              : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>{item.available ? 'Add to Cart' : 'Sold Out'}</span>
        </button>
      </div>
    </article>
  );
}

export default function MenuSection({
  groupedMenu,
  loading,
  selectedCategory,
  search,
  dietFilter,
  visibleCount,
  onSetVisibleCount,
  favorites,
  onToggleFavorite,
  onQuickView,
  onAddToCart,
}) {
  const allItems = useMemo(() => {
    const q = (search || '').trim().toLowerCase();
    const flat = [];
    Object.entries(groupedMenu || {}).forEach(([category, items]) => {
      if (selectedCategory !== 'All Food' && category !== selectedCategory) return;
      (items || []).forEach((item) => {
        if (dietFilter === 'VEG' && !item.veg) return;
        if (dietFilter === 'NON_VEG' && item.veg) return;
        if (q) {
          const hit =
            item.name?.toLowerCase().includes(q) ||
            item.description?.toLowerCase().includes(q) ||
            category.toLowerCase().includes(q);
          if (!hit) return;
        }
        flat.push({ ...item, category: item.category || category });
      });
    });
    return flat;
  }, [groupedMenu, selectedCategory, dietFilter, search]);

  const visibleItems = allItems.slice(0, visibleCount);
  const hasMore = visibleCount < allItems.length;

  return (
    <section id="menu-section" className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pb-20 sm:pt-12">
      {/* 4-Column Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div
              key={n}
              className="h-[340px] animate-pulse rounded-2xl border border-gray-100 bg-gray-50"
            />
          ))}
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-[#FAFAFA] p-12 text-center text-sm text-[#6B7280]">
          No dishes match your current filter. Try switching category or clearing your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleItems.map((item) => (
            <DishCard
              key={`${item.category}-${item.id}`}
              item={item}
              isFavorite={favorites.includes(item.id)}
              onToggleFavorite={onToggleFavorite}
              onQuickView={onQuickView}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}

      {/* Load More / Show Less */}
      {!loading && allItems.length > DEFAULT_VISIBLE && (
        <div className="mt-12 flex justify-center">
          {hasMore ? (
            <button
              type="button"
              onClick={() => onSetVisibleCount(allItems.length)}
              className="rounded-full bg-[#D61C1C] px-10 py-3 text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(214,28,28,0.28)] hover:bg-[#B51616] transition-all active:scale-95 cursor-pointer"
            >
              Load More
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSetVisibleCount(DEFAULT_VISIBLE)}
              className="rounded-full border border-gray-300 bg-white px-8 py-2.5 text-[13px] font-semibold text-[#141414] hover:border-[#D61C1C] hover:text-[#D61C1C] transition-all cursor-pointer"
            >
              Show Less
            </button>
          )}
        </div>
      )}
    </section>
  );
}
