import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronUp, Plus, Flame, Leaf, Sparkles } from 'lucide-react';
import { CATEGORY_DISPLAY_LABELS } from '../data/fallbackMenu';

function MenuItemCard({ item, onAddToCart }) {
  const variants = item.variants && item.variants.length > 0 ? item.variants : null;
  const [selectedVariant, setSelectedVariant] = useState(variants ? variants[0].variantName : 'Regular');
  const [spicePreference, setSpicePreference] = useState(item.spiceLevel || 'MEDIUM');

  const activePrice = useMemo(() => {
    if (!variants) return Number(item.basePrice || 0);
    const found = variants.find((v) => v.variantName === selectedVariant);
    return found ? Number(found.price) : Number(item.basePrice || 0);
  }, [variants, selectedVariant, item.basePrice]);

  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border p-4 transition-all ${
        item.available
          ? 'border-[#F5A623]/20 bg-[#2D1910] hover:border-[#F5A623]/50 shadow-lg shadow-black/20'
          : 'border-white/5 bg-[#24140D]/60 opacity-60'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            {item.veg ? (
              <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-emerald-500 text-emerald-400" title="Veg">
                <Leaf className="h-3 w-3" />
              </span>
            ) : (
              <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#D9381E] text-[#D9381E]" title="Non-Veg">
                <Flame className="h-3 w-3" />
              </span>
            )}
            <h4 className="font-semibold text-[#FAF3E8] text-base leading-snug">{item.name}</h4>
          </div>
          <span className="shrink-0 rounded-lg bg-[#1A0F0A] px-2.5 py-1 text-sm font-bold text-[#F5A623] border border-[#F5A623]/20">
            ₹{activePrice.toFixed(2)}
          </span>
        </div>

        {item.testItem && (
          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#D9381E]/20 border border-[#D9381E]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#F5A623]">
            <Sparkles className="h-3 w-3" />
            0% GST · Payment & Ledger Test Item
          </div>
        )}

        <p className="mt-2 text-xs text-[#FAF3E8]/70 leading-relaxed">{item.description}</p>

        {/* Portion Variants */}
        {variants && (
          <div className="mt-3">
            <div className="text-[11px] uppercase tracking-wider text-[#FAF3E8]/50 mb-1.5">Portion</div>
            <div className="flex flex-wrap gap-1.5">
              {variants.map((v) => (
                <button
                  key={v.variantName}
                  type="button"
                  onClick={() => setSelectedVariant(v.variantName)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium border transition-all ${
                    selectedVariant === v.variantName
                      ? 'border-[#F5A623] bg-[#F5A623] text-[#1A0F0A] font-bold'
                      : 'border-[#F5A623]/20 bg-[#1A0F0A]/70 text-[#FAF3E8]/80 hover:border-[#F5A623]/50'
                  }`}
                >
                  {v.variantName} · ₹{Number(v.price)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Spice Selector */}
        {item.spiceLevel !== 'NA' && !item.testItem && (
          <div className="mt-3">
            <div className="text-[11px] uppercase tracking-wider text-[#FAF3E8]/50 mb-1.5">Spice</div>
            <div className="flex gap-1.5">
              {['MILD', 'MEDIUM', 'SPICY'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSpicePreference(lvl)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium border transition-all ${
                    spicePreference === lvl
                      ? 'border-[#D9381E] bg-[#D9381E] text-white'
                      : 'border-white/10 bg-[#1A0F0A]/60 text-[#FAF3E8]/70 hover:border-white/25'
                  }`}
                >
                  {lvl.charAt(0) + lvl.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={!item.available}
        onClick={() =>
          onAddToCart({
            menuItemId: item.id,
            itemName: item.name,
            variantName: selectedVariant,
            unitPrice: activePrice,
            quantity: 1,
            spicePreference,
            isTestItem: Boolean(item.testItem),
          })
        }
        className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition-all ${
          item.available
            ? 'bg-[#F5A623] text-[#1A0F0A] hover:bg-[#f7b547] active:scale-[0.98]'
            : 'bg-white/10 text-white/40 cursor-not-allowed'
        }`}
      >
        <Plus className="h-4 w-4" />
        {item.available ? 'Add to Cart' : 'Sold Out'}
      </button>
    </div>
  );
}

export default function MenuSection({ groupedMenu, loading, onAddToCart }) {
  const [search, setSearch] = useState('');
  const [dietFilter, setDietFilter] = useState('ALL'); // ALL, VEG, NON_VEG
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [openCategories, setOpenCategories] = useState({
    Biryanis: true,
    Starters: true,
    'Test Items': true,
    Curries: false,
    Breads: false,
    Combos: true,
    Desserts: false,
  });

  const toggleCategory = (cat) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const filteredGroups = useMemo(() => {
    const result = {};
    const q = search.trim().toLowerCase();

    Object.entries(groupedMenu || {}).forEach(([category, items]) => {
      const filtered = (items || []).filter((item) => {
        if (dietFilter === 'VEG' && !item.veg) return false;
        if (dietFilter === 'NON_VEG' && item.veg) return false;
        if (onlyAvailable && !item.available) return false;
        if (q) {
          const matchName = item.name?.toLowerCase().includes(q);
          const matchDesc = item.description?.toLowerCase().includes(q);
          if (!matchName && !matchDesc) return false;
        }
        return true;
      });
      if (filtered.length > 0) {
        result[category] = filtered;
      }
    });
    return result;
  }, [groupedMenu, search, dietFilter, onlyAvailable]);

  return (
    <section id="menu-section" className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF3E8]">
            Royal Dum Menu
          </h2>
          <p className="text-sm text-[#FAF3E8]/65">
            Select your portion size & spice level. 5% GST applies (0% GST on ₹1 Test Chocolate).
          </p>
        </div>

        {/* Search & Filter Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F5A623]/70" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search biryani, kabab..."
              className="w-56 rounded-xl border border-[#F5A623]/25 bg-[#24140D] py-2 pl-9 pr-3 text-sm text-[#FAF3E8] placeholder-[#FAF3E8]/40 focus:border-[#F5A623] focus:outline-none"
            />
          </div>

          {['ALL', 'VEG', 'NON_VEG'].map((f) => (
            <button
              key={f}
              onClick={() => setDietFilter(f)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                dietFilter === f
                  ? 'border-[#F5A623] bg-[#F5A623] text-[#1A0F0A]'
                  : 'border-[#F5A623]/20 bg-[#24140D] text-[#FAF3E8]/80 hover:border-[#F5A623]/50'
              }`}
            >
              {f === 'ALL' ? 'All' : f === 'VEG' ? 'Veg Only' : 'Non-Veg'}
            </button>
          ))}

          <button
            onClick={() => setOnlyAvailable((v) => !v)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
              onlyAvailable
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                : 'border-[#F5A623]/20 bg-[#24140D] text-[#FAF3E8]/80 hover:border-[#F5A623]/50'
            }`}
          >
            In Stock Only
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-52 animate-pulse rounded-2xl bg-[#2D1910] border border-[#F5A623]/10" />
          ))}
        </div>
      ) : Object.keys(filteredGroups).length === 0 ? (
        <div className="rounded-2xl border border-[#F5A623]/20 bg-[#24140D] p-10 text-center text-[#FAF3E8]/65">
          No dishes match your search or filters.
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(filteredGroups).map(([category, items]) => {
            const isOpen = openCategories[category] ?? true;
            const displayTitle = CATEGORY_DISPLAY_LABELS[category] || category;
            return (
              <div
                key={category}
                className="overflow-hidden rounded-2xl border border-[#F5A623]/20 bg-[#24140D]"
              >
                <button
                  type="button"
                  onClick={() => toggleCategory(category)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-[#2D1910]/60 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-display text-lg sm:text-xl font-bold text-[#F5A623]">
                      {displayTitle}
                    </span>
                    <span className="rounded-full bg-[#1A0F0A] px-2.5 py-0.5 text-xs font-semibold text-[#FAF3E8]/80 border border-[#F5A623]/20">
                      {items.length}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 text-[#F5A623]" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-[#F5A623]" />
                  )}
                </button>

                {isOpen && (
                  <div className="grid gap-4 border-t border-[#F5A623]/10 p-5 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => (
                      <MenuItemCard key={item.id} item={item} onAddToCart={onAddToCart} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
