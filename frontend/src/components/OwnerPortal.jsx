import React, { useState, useEffect, useCallback } from 'react';
import {
  Lock,
  BarChart3,
  ChefHat,
  FileSpreadsheet,
  Utensils,
  Download,
  RefreshCw,
  CheckCircle2,
  Flame,
  Plus,
  Trash2,
  ToggleLeft,
  ToggleRight,
  IndianRupee,
  Bell,
  Receipt,
  MapPin,
  ExternalLink,
  Navigation,
} from 'lucide-react';
import { kitchenOwnerApi } from '../api/kitchenOwnerApi';
import { paymentLedgerApi } from '../api/paymentLedgerApi';
import { menuApi } from '../api/menuApi';
import { cartOrderApi } from '../api/cartOrderApi';
import { authDeliveryApi } from '../api/authDeliveryApi';

const inputCls =
  'w-full rounded-xl border border-gray-200 bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#141414] placeholder-gray-400 focus:border-[#D61C1C] focus:bg-white focus:outline-none transition-colors';

function CommandBanner({ eyebrow, title, accent, subtitle }) {
  return (
    <section className="relative overflow-hidden paper-surface pt-10 pb-14 sm:pt-12 sm:pb-16">
      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#D61C1C]">
          {eyebrow}
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#141414] sm:text-[42px] leading-tight">
          {title}{' '}
          <span className="font-dish text-[#D61C1C]">{accent}</span>
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#6B7280]">{subtitle}</p>
      </div>

      <svg
        viewBox="0 0 1440 54"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-8 w-full sm:h-11"
        aria-hidden="true"
      >
        <path
          d="M0,26 L48,18 L92,30 L146,16 L204,28 L260,14 L322,30 L388,18 L442,26 L508,14 L574,30 L640,18 L708,28 L774,14 L842,26 L910,16 L976,30 L1042,18 L1106,28 L1172,14 L1238,26 L1308,18 L1374,30 L1440,20 L1440,54 L0,54 Z"
          fill="#FFFFFF"
        />
      </svg>
    </section>
  );
}

export default function OwnerPortal({ currentUser, onAuthSuccess, onNotify, onRefreshStorefront }) {
  const isStaffToken = currentUser && ['ADMIN', 'OWNER'].includes(currentUser.role);
  const [unlocked, setUnlocked] = useState(Boolean(isStaffToken));
  const [role, setRole] = useState(currentUser?.role || '');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('alerts'); // alerts, manual_bill, overview, kot, ledger, menu

  // Alerts & Delivery
  const [alerts, setAlerts] = useState([]);
  const [deliveryBoys, setDeliveryBoys] = useState([]);

  // Manual Bill Form
  const [manualBill, setManualBill] = useState({
    customerName: '',
    customerPhone: '',
    orderType: 'TAKEAWAY',
    deliveryAddress: '',
    customDescription: 'Walk-in Biryani Order',
    customAmount: '',
    paymentMode: 'CASH',
    paymentVerified: true,
    notes: '',
  });

  // Overview
  const [overview, setOverview] = useState(null);
  const [paymentSplit, setPaymentSplit] = useState({});
  const [orderTypes, setOrderTypes] = useState({});

  // KOT & Handi
  const [kotQueue, setKotQueue] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [handiStatus, setHandiStatus] = useState('FRESH_DUM_READY');
  const [handiNote, setHandiNote] = useState('');

  // Ledger
  const [ledgerMonths, setLedgerMonths] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [monthEntries, setMonthEntries] = useState([]);
  const [monthSummary, setMonthSummary] = useState(null);

  // Menu Manager
  const [menuItems, setMenuItems] = useState([]);
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Biryanis',
    description: '',
    basePrice: '',
    veg: false,
  });

  useEffect(() => {
    if (isStaffToken) {
      setUnlocked(true);
      setRole(currentUser.role);
    }
  }, [isStaffToken, currentUser]);

  const loadAllOwnerData = useCallback(async () => {
    try {
      const [ov, pay, types, queue, handi, months, menu, pending, feed, riders] = await Promise.all([
        kitchenOwnerApi.getDashboardOverview(),
        kitchenOwnerApi.getPaymentBreakdown(),
        kitchenOwnerApi.getOrderTypes(),
        kitchenOwnerApi.getKotQueue(),
        kitchenOwnerApi.getHandiStatus(),
        paymentLedgerApi.getLedgerMonths(),
        menuApi.list(),
        cartOrderApi.listOrders({ status: 'PENDING' }),
        authDeliveryApi.getLiveAlertsFeed().catch(() => []),
        authDeliveryApi.getDeliveryBoys().catch(() => []),
      ]);
      setOverview(ov);
      setPaymentSplit(pay || {});
      setOrderTypes(types || {});
      setKotQueue(queue || []);
      setHandiStatus(handi?.handiStatus || 'FRESH_DUM_READY');
      setHandiNote(handi?.handiBannerNote || '');
      setLedgerMonths(months || []);
      setMenuItems(menu || []);
      setPendingOrders(pending || []);
      setAlerts(feed || []);
      setDeliveryBoys(riders || []);
      if (months?.length > 0 && !selectedMonth) {
        setSelectedMonth(months[months.length - 1].monthKey);
      }
    } catch (err) {
      onNotify('error', err.message);
    }
  }, [onNotify, selectedMonth]);

  useEffect(() => {
    if (unlocked) {
      loadAllOwnerData();
    }
  }, [unlocked, loadAllOwnerData]);

  useEffect(() => {
    if (!unlocked || !selectedMonth) return;
    const loadMonth = async () => {
      try {
        const [entries, summary] = await Promise.all([
          paymentLedgerApi.getMonthEntries(selectedMonth),
          paymentLedgerApi.getMonthSummary(selectedMonth),
        ]);
        setMonthEntries(entries || []);
        setMonthSummary(summary || null);
      } catch (err) {
        onNotify('error', err.message);
      }
    };
    loadMonth();
  }, [unlocked, selectedMonth, onNotify]);

  const handleStaffLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await authDeliveryApi.login({ username, password });
      if (!['ADMIN', 'OWNER'].includes(res.user.role)) {
        onNotify('error', 'This portal is for ADMIN or OWNER accounts only.');
        return;
      }
      localStorage.setItem('tbz_auth_token', res.token);
      onAuthSuccess(res.user);
      setUnlocked(true);
      setRole(res.user.role);
      onNotify('success', `Unlocked Command Center as ${res.user.fullName} (${res.user.role})`);
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleVerifyPayment = async (orderId) => {
    try {
      const res = await authDeliveryApi.verifyPayment(orderId);
      onNotify('success', `Payment verified for ${res.orderCode} & logged to ${res.monthKey}!`);
      loadAllOwnerData();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleDeliveryStageUpdate = async (orderId, deliveryStage, deliveryBoyId) => {
    try {
      await authDeliveryApi.updateDeliveryStage(orderId, {
        deliveryStage,
        deliveryBoyId: deliveryBoyId ? Number(deliveryBoyId) : undefined,
      });
      onNotify('success', `Updated stage to ${deliveryStage}`);
      loadAllOwnerData();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleManualBillSubmit = async (e) => {
    e.preventDefault();
    try {
      const created = await authDeliveryApi.createManualBill({
        ...manualBill,
        customAmount: Number(manualBill.customAmount),
      });
      onNotify('success', `Manual Bill ${created.orderCode} created & logged to ${created.monthKey}!`);
      setManualBill({
        customerName: '',
        customerPhone: '',
        orderType: 'TAKEAWAY',
        deliveryAddress: '',
        customDescription: 'Walk-in Biryani Order',
        customAmount: '',
        paymentMode: 'CASH',
        paymentVerified: true,
        notes: '',
      });
      loadAllOwnerData();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const advanceKot = async (order) => {
    const nextMap = { NEW: 'PREPARING', PREPARING: 'READY', READY: 'COMPLETED' };
    const nextStatus = nextMap[order.kotStatus] || 'COMPLETED';
    try {
      await kitchenOwnerApi.updateKotStatus(order.id, nextStatus);
      onNotify('success', `${order.orderCode} moved to ${nextStatus}`);
      loadAllOwnerData();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleHandiUpdate = async () => {
    try {
      await kitchenOwnerApi.updateHandiStatus(handiStatus, handiNote);
      onNotify('success', 'Dum Handi live banner updated!');
      onRefreshStorefront();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleCashConfirm = async (orderId) => {
    try {
      await paymentLedgerApi.confirmCashCounter(orderId, 'CASH', 'Counter Confirmed');
      onNotify('success', 'Cash payment confirmed & synced to monthly ledger!');
      loadAllOwnerData();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleToggleAvailability = async (item) => {
    try {
      await menuApi.toggleAvailability(item.id, !item.available);
      onNotify('success', `${item.name} marked ${!item.available ? 'In Stock' : 'Sold Out'}`);
      loadAllOwnerData();
      onRefreshStorefront();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleCreateMenuItem = async (e) => {
    e.preventDefault();
    try {
      await menuApi.create({
        ...newItem,
        basePrice: Number(newItem.basePrice),
        available: true,
      });
      setNewItem({ name: '', category: 'Biryanis', description: '', basePrice: '', veg: false });
      onNotify('success', 'New menu item added!');
      loadAllOwnerData();
      onRefreshStorefront();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleDeleteMenuItem = async (id) => {
    try {
      await menuApi.remove(id);
      onNotify('success', 'Menu item deleted');
      loadAllOwnerData();
      onRefreshStorefront();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  if (!unlocked) {
    return (
      <div className="w-full bg-white">
        <CommandBanner
          eyebrow="Management Portal"
          title="Admin & Owner"
          accent="Command Center"
          subtitle="Live order alerts, manual walk-in billing, KOT queue, rider dispatch, and monthly Excel ledger."
        />
        <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
          <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-[0_18px_45px_rgba(0,0,0,0.06)]">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D61C1C]/10 text-[#D61C1C]">
              <Lock className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-dish text-2xl font-bold text-[#141414]">Staff Sign In</h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              Restricted to ADMIN and OWNER accounts
            </p>

            <div className="mt-4 flex justify-center gap-2 rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] p-2.5">
              <button
                type="button"
                onClick={() => {
                  setUsername('tejasadmin');
                  setPassword('admin@tejasbiriyani');
                }}
                className="rounded-full border border-gray-200 bg-white px-3.5 py-1 text-[11px] font-bold text-[#141414] hover:border-[#D61C1C] hover:text-[#D61C1C] transition-colors cursor-pointer"
              >
                Fill Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  setUsername('manjunathak');
                  setPassword('manjunathtejas');
                }}
                className="rounded-full border border-gray-200 bg-white px-3.5 py-1 text-[11px] font-bold text-[#141414] hover:border-[#D61C1C] hover:text-[#D61C1C] transition-colors cursor-pointer"
              >
                Fill Owner
              </button>
            </div>

            <form onSubmit={handleStaffLogin} className="mt-5 space-y-3">
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username (tejasadmin / manjunathak)"
                className={inputCls}
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className={inputCls}
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#D61C1C] py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(214,28,28,0.28)] hover:bg-[#B51616] transition-all cursor-pointer"
              >
                Sign In to Command Center
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white">
      <CommandBanner
        eyebrow={`Signed in as ${role}`}
        title="Command"
        accent="Center"
        subtitle="Live Order Alerts · Manual Cash Bills · Kitchen KOT · Rider Dispatch · Month-Wise Excel Ledger"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 space-y-6">
        {/* Tab Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] p-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'alerts', label: `Live Alerts (${alerts.length})`, icon: Bell },
              { id: 'manual_bill', label: 'Manual Cash Bill', icon: Receipt },
              { id: 'overview', label: 'Analytics', icon: BarChart3 },
              { id: 'kot', label: `KOT (${kotQueue.length})`, icon: ChefHat },
              { id: 'ledger', label: 'Excel Ledger', icon: FileSpreadsheet },
              { id: 'menu', label: 'Menu Manager', icon: Utensils },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#D61C1C] text-white shadow-sm'
                      : 'bg-white text-[#444] border border-gray-200 hover:border-[#D61C1C] hover:text-[#D61C1C]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={loadAllOwnerData}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-[#141414] hover:border-[#D61C1C] hover:text-[#D61C1C] transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        {/* TAB: LIVE ORDER & LOCATION ALERTS + DELIVERY DISPATCH */}
        {activeTab === 'alerts' && (
          <div className="space-y-4">
            {alerts.length === 0 ? (
              <div className="rounded-3xl border border-gray-100 bg-[#FAFAFA] p-12 text-center">
                <Bell className="mx-auto h-9 w-9 text-gray-300" />
                <p className="mt-2 text-sm font-bold text-[#141414]">No live order alerts right now</p>
              </div>
            ) : (
              alerts.map((a) => (
                <div
                  key={a.orderId}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_8px_24px_rgba(0,0,0,0.04)] hover:border-red-100 transition-colors space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-base font-extrabold text-[#D61C1C]">
                        {a.orderCode}
                      </span>
                      <span className="rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-[11px] font-bold text-[#333]">
                        {a.orderType}
                      </span>
                      {a.isManualBill && (
                        <span className="rounded-full bg-[#F5A623]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#9A5B06]">
                          MANUAL BILL
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-0.5 text-[11px] font-bold border ${
                          a.paymentVerified
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                      >
                        {a.paymentVerified ? `VERIFIED (${a.paymentMode || 'PAID'})` : 'PAYMENT PENDING'}
                      </span>
                      <span className="rounded-full bg-[#141414] px-3 py-0.5 text-[11px] font-bold text-white">
                        {a.deliveryStage}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2 text-xs text-[#555]">
                    <div className="space-y-1.5">
                      <div>
                        <strong className="text-[#141414]">{a.customerName}</strong> ·{' '}
                        {a.customerPhone} · Total:{' '}
                        <strong className="text-[#D61C1C]">
                          ₹{Number(a.grandTotal).toFixed(2)}
                        </strong>
                      </div>
                      {a.deliveryAddress && (
                        <div className="flex items-start gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#D61C1C] shrink-0 mt-0.5" />
                          <span>{a.deliveryAddress}</span>
                        </div>
                      )}
                      {a.googleMapsUrl && (
                        <a
                          href={a.googleMapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#D61C1C] hover:underline font-semibold"
                        >
                          Customer Pin ({a.latitude?.toFixed(4)}, {a.longitude?.toFixed(4)}){' '}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <div className="space-y-2">
                      {a.assignedDeliveryBoyName && (
                        <div className="flex items-center gap-2 text-emerald-700 font-medium">
                          <Navigation className="h-3.5 w-3.5" />
                          Rider: <strong>{a.assignedDeliveryBoyName}</strong>
                          {a.riderLat != null && (
                            <span className="font-mono text-[11px]">
                              ({a.riderLat.toFixed(4)}, {a.riderLng.toFixed(4)})
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        {!a.paymentVerified && (
                          <button
                            type="button"
                            onClick={() => handleVerifyPayment(a.orderId)}
                            className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                          >
                            Verify Payment
                          </button>
                        )}

                        <select
                          defaultValue={a.assignedDeliveryBoyId || ''}
                          onChange={(e) =>
                            handleDeliveryStageUpdate(a.orderId, a.deliveryStage, e.target.value)
                          }
                          className="rounded-full border border-gray-200 bg-[#FAFAFA] px-3 py-1.5 text-xs text-[#141414] focus:border-[#D61C1C] focus:outline-none"
                        >
                          <option value="">Assign Rider...</option>
                          {deliveryBoys.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.fullName}
                            </option>
                          ))}
                        </select>

                        {['PACKING_DONE', 'OUT_FOR_DELIVERY', 'DELIVERED'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              handleDeliveryStageUpdate(a.orderId, st, a.assignedDeliveryBoyId)
                            }
                            className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-bold text-[#333] hover:border-[#141414] hover:bg-[#141414] hover:text-white transition-colors cursor-pointer"
                          >
                            {st.replace(/_/g, ' ')}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: MANUAL CASH BILL */}
        {activeTab === 'manual_bill' && (
          <form
            onSubmit={handleManualBillSubmit}
            className="mx-auto max-w-2xl rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-[0_18px_45px_rgba(0,0,0,0.06)] space-y-4"
          >
            <div>
              <h3 className="font-dish text-2xl font-bold text-[#141414]">
                Add Manual / Walk-In Cash Bill
              </h3>
              <p className="mt-1 text-xs text-[#6B7280]">
                Automatically calculates GST (0% on ₹1.00 items, 5% standard) and logs verified
                bills to the month-wise Excel ledger.
              </p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <input
                required
                placeholder="Customer Name *"
                value={manualBill.customerName}
                onChange={(e) => setManualBill({ ...manualBill, customerName: e.target.value })}
                className={inputCls}
              />
              <input
                required
                placeholder="Phone Number *"
                value={manualBill.customerPhone}
                onChange={(e) => setManualBill({ ...manualBill, customerPhone: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-3">
              <select
                value={manualBill.orderType}
                onChange={(e) => setManualBill({ ...manualBill, orderType: e.target.value })}
                className={inputCls}
              >
                <option value="TAKEAWAY">TAKEAWAY</option>
                <option value="DINE_IN">DINE_IN</option>
                <option value="DELIVERY">DELIVERY</option>
              </select>

              <select
                value={manualBill.paymentMode}
                onChange={(e) => setManualBill({ ...manualBill, paymentMode: e.target.value })}
                className={inputCls}
              >
                <option value="CASH">CASH</option>
                <option value="DIRECT_UPI">DIRECT_UPI</option>
                <option value="CARD">CARD</option>
              </select>

              <input
                required
                type="number"
                step="0.01"
                placeholder="Amount (₹) *"
                value={manualBill.customAmount}
                onChange={(e) => setManualBill({ ...manualBill, customAmount: e.target.value })}
                className={inputCls}
              />
            </div>

            <input
              placeholder="Bill Description (e.g. 2x Chicken Dum Biryani)"
              value={manualBill.customDescription}
              onChange={(e) => setManualBill({ ...manualBill, customDescription: e.target.value })}
              className={inputCls}
            />

            {manualBill.orderType === 'DELIVERY' && (
              <input
                placeholder="Delivery Address"
                value={manualBill.deliveryAddress}
                onChange={(e) => setManualBill({ ...manualBill, deliveryAddress: e.target.value })}
                className={inputCls}
              />
            )}

            <label className="flex items-center gap-2 text-xs font-medium text-[#444]">
              <input
                type="checkbox"
                className="accent-[#D61C1C]"
                checked={manualBill.paymentVerified}
                onChange={(e) =>
                  setManualBill({ ...manualBill, paymentVerified: e.target.checked })
                }
              />
              Mark Payment Verified & Sync to Month-Wise Excel Ledger immediately
            </label>

            <button
              type="submit"
              className="w-full rounded-full bg-[#D61C1C] py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(214,28,28,0.28)] hover:bg-[#B51616] transition-all cursor-pointer"
            >
              Create Manual Bill
            </button>
          </form>
        )}

        {/* TAB: ANALYTICS OVERVIEW */}
        {activeTab === 'overview' && overview && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Today's Revenue", val: `₹${Number(overview.todayRevenue).toFixed(2)}` },
                {
                  label: `${overview.currentMonthKey} Revenue`,
                  val: `₹${Number(overview.currentMonthRevenue).toFixed(2)}`,
                },
                { label: 'Total Paid Orders', val: overview.totalPaidOrders },
                {
                  label: 'Average Order Value',
                  val: `₹${Number(overview.averageOrderValue).toFixed(2)}`,
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] p-5"
                >
                  <div className="text-xs font-medium text-[#6B7280]">{kpi.label}</div>
                  <div className="mt-2 font-dish text-2xl font-extrabold text-[#D61C1C]">
                    {kpi.val}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs space-y-3">
                <h3 className="font-dish text-lg font-bold text-[#141414]">Top Selling Dishes</h3>
                {(overview.topItems || []).map((it) => (
                  <div
                    key={it.itemName}
                    className="flex justify-between text-xs border-b border-gray-100 pb-2 text-[#444]"
                  >
                    <span>
                      {it.itemName} ({it.quantitySold}x)
                    </span>
                    <span className="font-bold text-[#D61C1C]">
                      ₹{Number(it.revenue).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs space-y-3">
                <h3 className="font-dish text-lg font-bold text-[#141414]">Payment Mode Split</h3>
                {Object.entries(paymentSplit).map(([mode, amt]) => (
                  <div
                    key={mode}
                    className="flex justify-between text-xs border-b border-gray-100 pb-2 text-[#444]"
                  >
                    <span>{mode}</span>
                    <span className="font-bold text-emerald-700">₹{Number(amt).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs space-y-3">
                <h3 className="font-dish text-lg font-bold text-[#141414]">Order Types</h3>
                {Object.entries(orderTypes).map(([type, count]) => (
                  <div
                    key={type}
                    className="flex justify-between text-xs border-b border-gray-100 pb-2 text-[#444]"
                  >
                    <span>{type}</span>
                    <span className="font-bold text-[#141414]">{count} orders</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: KOT BOARD & HANDI */}
        {activeTab === 'kot' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] p-5 space-y-3">
              <div className="flex items-center gap-2 font-dish text-lg font-bold text-[#141414]">
                <Flame className="h-5 w-5 text-[#D61C1C]" /> Live Dum Handi Banner Control
              </div>
              <div className="grid gap-3 md:grid-cols-4">
                <select
                  value={handiStatus}
                  onChange={(e) => setHandiStatus(e.target.value)}
                  className={inputCls}
                >
                  <option value="FRESH_DUM_READY">FRESH_DUM_READY</option>
                  <option value="HIGH_RUSH">HIGH_RUSH</option>
                  <option value="SOLD_OUT">SOLD_OUT</option>
                </select>
                <input
                  type="text"
                  value={handiNote}
                  onChange={(e) => setHandiNote(e.target.value)}
                  placeholder="Banner announcement note"
                  className={`md:col-span-2 ${inputCls}`}
                />
                <button
                  type="button"
                  onClick={handleHandiUpdate}
                  className="rounded-full bg-[#D61C1C] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#B51616] transition-colors cursor-pointer"
                >
                  Update Handi Banner
                </button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {kotQueue.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-extrabold text-[#D61C1C]">
                      {order.orderCode}
                    </span>
                    <span className="rounded-full bg-[#141414] px-2.5 py-0.5 text-[11px] font-bold text-white">
                      {order.kotStatus}
                    </span>
                  </div>
                  <div className="text-xs text-[#6B7280]">
                    {order.customerName} · {order.orderType} · Est: {order.estimatedPrepMinutes}m
                  </div>
                  <div className="space-y-1 border-t border-gray-100 pt-2.5 text-xs text-[#333]">
                    {(order.items || []).map((it, idx) => (
                      <div key={idx}>
                        {it.quantity}× {it.itemName} ({it.variantName}) [{it.spicePreference}]
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => advanceKot(order)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#D61C1C] py-2.5 text-xs font-bold text-white hover:bg-[#B51616] transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Advance KOT Status
                  </button>
                </div>
              ))}
            </div>

            {pendingOrders.length > 0 && (
              <div className="rounded-2xl border border-gray-100 bg-[#FAFAFA] p-5 space-y-3">
                <h3 className="font-dish text-lg font-bold text-[#141414]">
                  Pending Counter / Cash Orders
                </h3>
                <div className="space-y-2">
                  {pendingOrders.map((o) => (
                    <div
                      key={o.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-100 bg-white p-3.5 text-xs"
                    >
                      <span className="text-[#444]">
                        <strong className="font-mono text-[#D61C1C]">{o.orderCode}</strong> ·{' '}
                        {o.customerName} · <strong>₹{Number(o.grandTotal).toFixed(2)}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCashConfirm(o.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <IndianRupee className="h-3.5 w-3.5" /> Confirm Cash Paid
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: MONTH-WISE EXCEL LEDGER */}
        {activeTab === 'ledger' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] p-4">
              <div className="flex flex-wrap gap-2">
                {ledgerMonths.map((m) => (
                  <button
                    key={m.monthKey}
                    type="button"
                    onClick={() => setSelectedMonth(m.monthKey)}
                    className={`rounded-full px-4 py-2 text-xs font-bold border transition-all cursor-pointer ${
                      selectedMonth === m.monthKey
                        ? 'border-[#D61C1C] bg-[#D61C1C] text-white'
                        : 'border-gray-200 bg-white text-[#444] hover:border-[#D61C1C]'
                    }`}
                  >
                    {m.monthKey} ({m.orderCount})
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={paymentLedgerApi.getExportAllXlsxUrl()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Download className="h-3.5 w-3.5" /> All Months (.xlsx)
                </a>
                {selectedMonth && (
                  <>
                    <a
                      href={paymentLedgerApi.getExportMonthXlsxUrl(selectedMonth)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#D61C1C] px-4 py-2 text-xs font-bold text-white hover:bg-[#B51616]"
                    >
                      <Download className="h-3.5 w-3.5" /> {selectedMonth} (.xlsx)
                    </a>
                    <a
                      href={paymentLedgerApi.getExportMonthCsvUrl(selectedMonth)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#141414] bg-white px-4 py-2 text-xs font-bold text-[#141414] hover:bg-[#141414] hover:text-white transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" /> CSV
                    </a>
                  </>
                )}
              </div>
            </div>

            {monthSummary && (
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] p-5">
                  <div className="text-xs font-medium text-[#6B7280]">
                    Gross Sales ({selectedMonth})
                  </div>
                  <div className="mt-1 font-dish text-2xl font-extrabold text-[#D61C1C]">
                    ₹{Number(monthSummary.grossSales).toFixed(2)}
                  </div>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs">
                  <div className="text-xs font-medium text-[#6B7280]">Subtotal</div>
                  <div className="mt-1 font-dish text-2xl font-extrabold text-[#141414]">
                    ₹{Number(monthSummary.subtotal).toFixed(2)}
                  </div>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs">
                  <div className="text-xs font-medium text-[#6B7280]">GST Collected</div>
                  <div className="mt-1 font-dish text-2xl font-extrabold text-[#141414]">
                    ₹{Number(monthSummary.gstCollected).toFixed(2)}
                  </div>
                </div>
              </div>
            )}

            <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="paper-surface text-[#141414] border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 font-bold">Order Code</th>
                    <th className="px-4 py-3 font-bold">Customer</th>
                    <th className="px-4 py-3 font-bold">Type</th>
                    <th className="px-4 py-3 font-bold">Payment</th>
                    <th className="px-4 py-3 font-bold">Subtotal</th>
                    <th className="px-4 py-3 font-bold">GST</th>
                    <th className="px-4 py-3 font-bold">Total Paid</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-[#444]">
                  {monthEntries.map((e) => (
                    <tr key={e.id} className="hover:bg-[#FAF6F1]/70">
                      <td className="px-4 py-3 font-mono font-bold text-[#D61C1C]">
                        {e.orderCode}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-[#141414]">{e.customerName}</span>
                        <div className="text-[11px] text-[#6B7280]">{e.customerPhone}</div>
                      </td>
                      <td className="px-4 py-3">{e.orderType}</td>
                      <td className="px-4 py-3">{e.paymentMode}</td>
                      <td className="px-4 py-3">₹{Number(e.subtotal).toFixed(2)}</td>
                      <td className="px-4 py-3">₹{Number(e.gstAmount).toFixed(2)}</td>
                      <td className="px-4 py-3 font-bold text-emerald-700">
                        ₹{Number(e.grossTotal).toFixed(2)}
                      </td>
                      <td className="px-4 py-3">{e.ledgerStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: MENU MANAGER */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateMenuItem}
              className="grid gap-3 rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] p-5 md:grid-cols-6 items-center"
            >
              <input
                required
                placeholder="Dish Name *"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                className={`md:col-span-2 ${inputCls}`}
              />
              <select
                value={newItem.category}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                className={inputCls}
              >
                {[
                  'Biryanis',
                  'Starters',
                  'Curries',
                  'Breads',
                  'Combos',
                  'Desserts & Beverages',
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                required
                type="number"
                step="0.01"
                placeholder="Price (₹) *"
                value={newItem.basePrice}
                onChange={(e) => setNewItem({ ...newItem, basePrice: e.target.value })}
                className={inputCls}
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-[#444] px-2">
                <input
                  type="checkbox"
                  className="accent-[#D61C1C]"
                  checked={newItem.veg}
                  onChange={(e) => setNewItem({ ...newItem, veg: e.target.checked })}
                />
                Veg Dish
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#D61C1C] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#B51616] transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Add Dish
              </button>
            </form>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-xs hover:border-red-100 transition-colors"
                >
                  <div>
                    <div className="text-sm font-bold text-[#141414]">{item.name}</div>
                    <div className="text-xs text-[#6B7280] mt-0.5">
                      {item.category} ·{' '}
                      <span className="font-bold text-[#D61C1C]">
                        ₹{Number(item.basePrice).toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(item)}
                      className={`rounded-full p-1.5 cursor-pointer ${
                        item.available ? 'text-emerald-600' : 'text-amber-500'
                      }`}
                      title="Toggle Stock"
                    >
                      {item.available ? (
                        <ToggleRight className="h-6 w-6" />
                      ) : (
                        <ToggleLeft className="h-6 w-6" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMenuItem(item.id)}
                      className="rounded-full p-1.5 text-gray-400 hover:bg-red-50 hover:text-[#D61C1C] transition-colors cursor-pointer"
                      title="Delete Item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
