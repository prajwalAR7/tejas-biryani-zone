import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import HeroBanner from './components/HeroBanner';
import MenuSection from './components/MenuSection';
import Footer from './components/Footer';
import DishQuickViewModal from './components/DishQuickViewModal';
import CartDrawer from './components/CartDrawer';
import CateringTablesSection from './components/CateringTablesSection';
import OrderTrackerModal from './components/OrderTrackerModal';
import OwnerPortal from './components/OwnerPortal';
import DeliveryPortal from './components/DeliveryPortal';
import AuthModal from './components/AuthModal';
import CustomerAccountModal from './components/CustomerAccountModal';
import { menuApi } from './api/menuApi';
import { kitchenOwnerApi } from './api/kitchenOwnerApi';
import { authDeliveryApi } from './api/authDeliveryApi';
import { FALLBACK_MENU_GROUPED } from './data/fallbackMenu';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState('home'); // home, menu, tables, catering, owner, delivery
  const [groupedMenu, setGroupedMenu] = useState(FALLBACK_MENU_GROUPED);
  const [handiState, setHandiState] = useState(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All Food');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState('ALL');
  const [visibleCount, setVisibleCount] = useState(8);

  const [favorites, setFavorites] = useState(() => {
    try {
      const raw = localStorage.getItem('tbz_favorites');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [quickViewItem, setQuickViewItem] = useState(null);

  const [currentUser, setCurrentUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [trackerCode, setTrackerCode] = useState('');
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
      } else {
        setGroupedMenu(FALLBACK_MENU_GROUPED);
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
    const token = localStorage.getItem('tbz_auth_token');
    if (token) {
      authDeliveryApi
        .me()
        .then((user) => setCurrentUser(user))
        .catch(() => localStorage.removeItem('tbz_auth_token'));
    }
  }, [loadStorefrontData]);

  const handleToggleFavorite = (itemId) => {
    setFavorites((prev) => {
      const next = prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId];
      try {
        localStorage.setItem('tbz_favorites', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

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

  const handleOpenTracker = (orderCode = '') => {
    setTrackerCode(orderCode);
    setTrackerOpen(true);
  };

  const handleOrderOnline = () => {
    if (cartItems.length > 0) {
      setCartOpen(true);
      return;
    }
    setActiveView('menu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoMenu = () => {
    setActiveView('menu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    localStorage.removeItem('tbz_auth_token');
    setCurrentUser(null);
    setActiveView('home');
    notify('success', 'Signed out successfully');
  };

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const categoryList = useMemo(() => Object.keys(groupedMenu || {}), [groupedMenu]);
  const filterCategories = useMemo(() => ['All Food', ...categoryList], [categoryList]);

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setVisibleCount(8);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setVisibleCount(8);
  };

  const handleDietFilterChange = (filter) => {
    setDietFilter(filter);
    setVisibleCount(8);
  };

  return (
    <div className="min-h-screen bg-white text-[#141414] flex flex-col">
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        cartCount={cartCount}
        currentUser={currentUser}
        handiState={handiState}
        onOpenCart={() => setCartOpen(true)}
        onOpenTracker={handleOpenTracker}
        onOpenAuthOrAccount={() => (currentUser ? setAccountOpen(true) : setAuthOpen(true))}
        onOrderOnline={handleOrderOnline}
        backendOnline={backendOnline}
      />

      <main className="flex-1 w-full">
        {activeView === 'home' && (
          <HomePage
            handiState={handiState}
            onExploreMenu={handleGoMenu}
            onGoBookings={() => {
              setActiveView('tables');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'menu' && (
          <>
            <HeroBanner
              categories={filterCategories}
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              search={searchQuery}
              onSearchChange={handleSearchChange}
              dietFilter={dietFilter}
              onDietFilterChange={handleDietFilterChange}
            />
            <MenuSection
              groupedMenu={groupedMenu}
              loading={loadingMenu}
              selectedCategory={selectedCategory}
              search={searchQuery}
              dietFilter={dietFilter}
              visibleCount={visibleCount}
              onSetVisibleCount={setVisibleCount}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              onQuickView={(item) => setQuickViewItem(item)}
              onAddToCart={handleAddToCart}
            />
          </>
        )}

        {activeView === 'tables' && <CateringTablesSection mode="tables" onNotify={notify} />}

        {activeView === 'catering' && <CateringTablesSection mode="catering" onNotify={notify} />}

        {activeView === 'delivery' && (
          <DeliveryPortal
            currentUser={currentUser}
            onOpenAuth={() => setAuthOpen(true)}
            onNotify={notify}
          />
        )}

        {activeView === 'owner' && (
          <OwnerPortal
            currentUser={currentUser}
            onAuthSuccess={(u) => setCurrentUser(u)}
            onNotify={notify}
            onRefreshStorefront={loadStorefrontData}
          />
        )}
      </main>

      <Footer
        categories={categoryList}
        handiState={handiState}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectCategory={handleSelectCategory}
        onOpenTracker={handleOpenTracker}
        onNotify={notify}
      />

      <DishQuickViewModal
        key={quickViewItem?.id || 'closed'}
        item={quickViewItem}
        onClose={() => setQuickViewItem(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        currentUser={currentUser}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
        onTrackOrder={handleOpenTracker}
        onNotify={notify}
      />

      <OrderTrackerModal
        isOpen={trackerOpen}
        onClose={() => setTrackerOpen(false)}
        initialOrderCode={trackerCode}
        onNotify={notify}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          if (user.role === 'DELIVERY') setActiveView('delivery');
          else if (['ADMIN', 'OWNER'].includes(user.role)) setActiveView('owner');
        }}
        onNotify={notify}
      />

      <CustomerAccountModal
        isOpen={accountOpen}
        onClose={() => setAccountOpen(false)}
        user={currentUser}
        onUserUpdated={(u) => setCurrentUser(u)}
        onLogout={handleLogout}
        onTrackOrder={handleOpenTracker}
        onNotify={notify}
      />

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full border px-5 py-3 text-xs font-semibold shadow-2xl ${
            toast.type === 'error'
              ? 'border-red-200 bg-[#D61C1C] text-white'
              : 'border-emerald-200 bg-[#141414] text-white'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 text-white" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 opacity-75 hover:opacity-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
