import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import MenuSection from './components/MenuSection';
import CartDrawer from './components/CartDrawer';
import CateringTablesSection from './components/CateringTablesSection';
import OrderTrackerModal from './components/OrderTrackerModal';
import OwnerPortal from './components/OwnerPortal';
import { menuApi } from './api/menuApi';
import { kitchenOwnerApi } from './api/kitchenOwnerApi';
import { FALLBACK_MENU_GROUPED } from './data/fallbackMenu';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState('storefront'); // storefront, bookings, owner
  const [groupedMenu, setGroupedMenu] = useState(FALLBACK_MENU_GROUPED);
  const [handiState, setHandiState] = useState(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [loadingMenu, setLoadingMenu] = useState(true);

  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const loadStorefrontData = useCallback(async () => {
    setLoadingMenu(true);
    try {
      const [menuRes, handiRes, healthRes] = await Promise.all([
        menuApi.getGrouped(),
        kitchenOwnerApi.getHandiStatus(),
        kitchenOwnerApi.getHealth(),
      ]);
      if (menuRes && Object.keys(menuRes).length > 0) {
        setGroupedMenu(menuRes);
      }
      setHandiState(handiRes);
      setBackendOnline(healthRes?.status === 'UP');
    } catch {
      setGroupedMenu(FALLBACK_MENU_GROUPED);
      setBackendOnline(false);
    } finally {
      setLoadingMenu(false);
    }
  }, []);

  useEffect(() => {
    loadStorefrontData();
  }, [loadStorefrontData]);

  const handleAddToCart = (newItem) => {
    setCartItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.menuItemId === newItem.menuItemId &&
          i.variantName === newItem.variantName &&
          i.spicePreference === newItem.spicePreference
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + newItem.quantity };
        return updated;
      }
      return [...prev, newItem];
    });
    notify('success', `Added ${newItem.itemName} (${newItem.variantName}) to cart`);
  };

  const handleQuickTestChocolate = async () => {
    try {
      const item = await menuApi.getTestItem();
      handleAddToCart({
        menuItemId: item.id,
        itemName: item.name,
        variantName: 'Regular',
        unitPrice: Number(item.basePrice),
        quantity: 1,
        spicePreference: 'NA',
        isTestItem: true,
      });
      setCartOpen(true);
    } catch {
      const fallbackTest = FALLBACK_MENU_GROUPED['Test Items'][0];
      handleAddToCart({
        menuItemId: fallbackTest.id,
        itemName: fallbackTest.name,
        variantName: 'Regular',
        unitPrice: 1,
        quantity: 1,
        spicePreference: 'NA',
        isTestItem: true,
      });
      setCartOpen(true);
    }
  };

  const handleUpdateQty = (idx, nextQty) => {
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((_, i) => i !== idx));
      return;
    }
    setCartItems((prev) => prev.map((it, i) => (i === idx ? { ...it, quantity: nextQty } : it)));
  };

  const handleRemoveItem = (idx) => {
    setCartItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#1A0F0A] text-[#FAF3E8] flex flex-col">
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenTracker={() => setTrackerOpen(true)}
        backendOnline={backendOnline}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 space-y-10">
        {activeView === 'storefront' && (
          <>
            <HeroBanner
              handiState={handiState}
              onQuickTestChocolate={handleQuickTestChocolate}
              onScrollToMenu={() =>
                document.getElementById('menu-section')?.scrollIntoView({ behavior: 'smooth' })
              }
              onGoBookings={() => setActiveView('bookings')}
              onGoOwner={() => setActiveView('owner')}
            />
            <MenuSection
              groupedMenu={groupedMenu}
              loading={loadingMenu}
              onAddToCart={handleAddToCart}
            />
          </>
        )}

        {activeView === 'bookings' && <CateringTablesSection onNotify={notify} />}

        {activeView === 'owner' && (
          <OwnerPortal onNotify={notify} onRefreshStorefront={loadStorefrontData} />
        )}
      </main>

      <footer className="border-t border-[#F5A623]/15 bg-[#24140D] py-6 text-center text-xs text-[#FAF3E8]/60">
        <div className="font-display text-sm font-bold text-[#F5A623]">Tejas Biryani Zone</div>
        <div className="mt-1">No. 35, 8th Cross, Vignana Nagar, Bengaluru - 560075</div>
      </footer>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
        onNotify={notify}
      />

      <OrderTrackerModal
        isOpen={trackerOpen}
        onClose={() => setTrackerOpen(false)}
        onNotify={notify}
      />

      {/* Toast Alert */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-2xl ${
            toast.type === 'error'
              ? 'border-[#D9381E] bg-[#2D1910] text-red-200'
              : 'border-emerald-500/50 bg-[#24140D] text-emerald-200'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 text-[#D9381E]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          )}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 opacity-70 hover:opacity-100">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
