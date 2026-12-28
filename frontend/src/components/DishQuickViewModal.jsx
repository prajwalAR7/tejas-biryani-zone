import React, { useState, useMemo } from 'react';
import { X, Star, ShoppingBag, Flame, Leaf, Minus, Plus } from 'lucide-react';
import { resolveDishImage } from '../data/dishImages';

export default function DishQuickViewModal({ item, onClose, onAddToCart }) {
  const variants = item?.variants && item.variants.length > 0 ? item.variants : null;
  const [selectedVariant, setSelectedVariant] = useState(
    variants ? variants[0].variantName : 'Regular'
  );
  const [spicePreference, setSpicePreference] = useState(item?.spiceLevel || 'MEDIUM');
  const [quantity, setQuantity] = useState(1);

  const activePrice = useMemo(() => {
    if (!item) return 0;
    if (!variants) return Number(item.basePrice || 0);
    const found = variants.find((v) => v.variantName === selectedVariant);
    return found ? Number(found.price) : Number(item.basePrice || 0);
  }, [item, variants, selectedVariant]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl grid md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-[#141414] hover:bg-[#D61C1C] hover:text-white transition-colors cursor-pointer"
          aria-label="Close quick view"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Image side */}
        <div className="md:col-span-5 flex items-center justify-center bg-white p-8 border-b md:border-b-0 md:border-r border-gray-100">
          {(() => {
            const img = resolveDishImage(item);
            if (img.mode === 'studio') {
              return (
                <img
                  src={img.src}
                  alt={item.name}
                  className="h-52 w-52 object-contain mix-blend-multiply"
                />
              );
            }
            if (img.mode === 'bowl') {
              return (
                <div className="relative h-48 w-48 overflow-hidden rounded-full bg-[#1C1714] p-1.5 shadow-[0_18px_35px_rgba(0,0,0,0.22)]">
                  <img
                    src={img.src}
                    alt={item.name}
                    className="h-full w-full rounded-full object-cover object-center scale-[1.04]"
                  />
                </div>
              );
            }
            return (
              <div className="relative h-48 w-48 overflow-hidden rounded-full shadow-[0_18px_35px_rgba(0,0,0,0.16)] ring-8 ring-gray-50">
                <img
                  src={img.src}
                  alt={item.name}
                  className="h-full w-full object-cover object-[70%_55%]"
                />
              </div>
            );
          })()}
        </div>

        {/* Details side */}
        <div className="md:col-span-7 p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2">
            {item.veg ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                <Leaf className="h-3 w-3" /> Veg
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#D61C1C] border border-red-200">
                <Flame className="h-3 w-3" /> Non-Veg
              </span>
            )}
            <span className="text-[11px] font-medium text-[#6B7280]">{item.category}</span>
          </div>

          <div>
            <h3 className="font-dish text-2xl font-bold text-[#141414] leading-tight">
              {item.name}
            </h3>
            <div className="mt-1.5 flex items-center gap-1 text-[#F5A623]">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="h-3.5 w-3.5 fill-current" />
              ))}
              <span className="ml-1 text-xs font-medium text-[#6B7280]">(4.9)</span>
            </div>
          </div>

          <p className="text-sm text-[#6B7280] leading-relaxed">{item.description}</p>

          <div className="text-2xl font-extrabold text-[#D61C1C]">
            ₹{(activePrice * quantity).toFixed(2)}
          </div>

          {/* Variants */}
          {variants && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
                Choose Portion
              </div>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button
                    key={v.variantName}
                    type="button"
                    onClick={() => setSelectedVariant(v.variantName)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all cursor-pointer ${
                      selectedVariant === v.variantName
                        ? 'border-[#D61C1C] bg-[#D61C1C] text-white'
                        : 'border-gray-200 bg-white text-[#222] hover:border-[#D61C1C]'
                    }`}
                  >
                    {v.variantName} · ₹{Number(v.price)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Spice */}
          {item.spiceLevel !== 'NA' && !item.testItem && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
                Spice Level
              </div>
              <div className="flex gap-2">
                {['MILD', 'MEDIUM', 'SPICY'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSpicePreference(lvl)}
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold border transition-all cursor-pointer ${
                      spicePreference === lvl
                        ? 'border-[#141414] bg-[#141414] text-white'
                        : 'border-gray-200 bg-white text-[#555] hover:border-[#141414]'
                    }`}
                  >
                    {lvl.charAt(0) + lvl.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Add to Cart */}
          <div className="flex items-center gap-3 pt-2">
            <div className="inline-flex items-center rounded-full border border-gray-200 bg-[#F8F8F8]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 items-center justify-center text-[#141414] hover:text-[#D61C1C] cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-7 text-center text-sm font-bold text-[#141414]">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="flex h-10 w-10 items-center justify-center text-[#141414] hover:text-[#D61C1C] cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={!item.available}
              onClick={() => {
                onAddToCart({
                  menuItemId: item.id,
                  itemName: item.name,
                  variantName: selectedVariant,
                  unitPrice: activePrice,
                  quantity,
                  spicePreference,
                  isTestItem: Boolean(item.testItem),
                });
                onClose();
              }}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                item.available
                  ? 'bg-[#141414] text-white hover:bg-[#D61C1C]'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              {item.available ? 'Add to Cart' : 'Sold Out'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
