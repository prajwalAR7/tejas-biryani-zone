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
} from 'lucide-react';
import { kitchenOwnerApi } from '../api/kitchenOwnerApi';
import { paymentLedgerApi } from '../api/paymentLedgerApi';
import { menuApi } from '../api/menuApi';
import { cartOrderApi } from '../api/cartOrderApi';

export default function OwnerPortal({ onNotify, onRefreshStorefront }) {
  const [unlocked, setUnlocked] = useState(false);
  const [role, setRole] = useState('');
  const [pin, setPin] = useState('');
  const [activeTab, setActiveTab] = useState('overview'); // overview, kot, ledger, menu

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

  const loadAllOwnerData = useCallback(async () => {
    try {
      const [ov, pay, types, queue, handi, months, menu, pending] = await Promise.all([
        kitchenOwnerApi.getDashboardOverview(),
        kitchenOwnerApi.getPaymentBreakdown(),
        kitchenOwnerApi.getOrderTypes(),
        kitchenOwnerApi.getKotQueue(),
        kitchenOwnerApi.getHandiStatus(),
        paymentLedgerApi.getLedgerMonths(),
        menuApi.list(),
        cartOrderApi.listOrders({ status: 'PENDING' }),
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

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await kitchenOwnerApi.verifyPin(pin);
      if (res.valid) {
        setUnlocked(true);
        setRole(res.role);
        onNotify('success', `Unlocked as ${res.role}`);
      } else {
        onNotify('error', 'Invalid PIN. Try 2617 (Owner) or 1234 (Kitchen).');
      }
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
      <div className="mx-auto max-w-md rounded-3xl border border-[#F5A623]/30 bg-[#24140D] p-8 text-center shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5A623]/15 text-[#F5A623]">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold text-[#FAF3E8]">
          Owner & Kitchen Portal
        </h2>
        <p className="mt-1 text-xs text-[#FAF3E8]/65">
          Dev Hint: Owner PIN <span className="font-mono font-bold text-[#F5A623]">2617</span> · Kitchen PIN{' '}
          <span className="font-mono font-bold text-[#F5A623]">1234</span>
        </p>

        <form onSubmit={handlePinSubmit} className="mt-6 space-y-3">
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter PIN"
            className="w-full rounded-xl border border-[#F5A623]/30 bg-[#1A0F0A] px-4 py-3 text-center text-lg tracking-widest text-[#FAF3E8] focus:border-[#F5A623] focus:outline-none"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#F5A623] py-3 text-sm font-bold text-[#1A0F0A] hover:bg-[#f7b547]"
          >
            Unlock Portal
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F5A623]/20 bg-[#24140D] p-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#FAF3E8]">
            Tejas Operations Hub <span className="text-sm font-normal text-[#F5A623]">({role})</span>
          </h2>
          <p className="text-xs text-[#FAF3E8]/60">Vignana Nagar Branch · Real-time KOT & Month-Wise Excel Ledger</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'overview', label: 'Analytics', icon: BarChart3 },
            { id: 'kot', label: `KOT Board (${kotQueue.length})`, icon: ChefHat },
            { id: 'ledger', label: 'Excel Ledger', icon: FileSpreadsheet },
            { id: 'menu', label: 'Menu Manager', icon: Utensils },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-[#F5A623] text-[#1A0F0A]'
                    : 'bg-[#1A0F0A] text-[#FAF3E8]/80 hover:text-[#F5A623]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
          <button
            onClick={loadAllOwnerData}
            className="rounded-xl border border-[#F5A623]/30 p-2 text-[#F5A623] hover:bg-[#1A0F0A]"
            title="Refresh Data"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* TAB 1: ANALYTICS OVERVIEW */}
      {activeTab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Today's Revenue", val: `₹${Number(overview.todayRevenue).toFixed(2)}` },
              { label: `${overview.currentMonthKey} Revenue`, val: `₹${Number(overview.currentMonthRevenue).toFixed(2)}` },
              { label: 'Total Paid Orders', val: overview.totalPaidOrders },
              { label: 'Average Order Value', val: `₹${Number(overview.averageOrderValue).toFixed(2)}` },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl border border-[#F5A623]/20 bg-[#2D1910] p-5">
                <div className="text-xs text-[#FAF3E8]/60">{kpi.label}</div>
                <div className="mt-2 font-display text-2xl font-bold text-[#F5A623]">{kpi.val}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-[#F5A623]/20 bg-[#24140D] p-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#F5A623]">Top Selling Dishes</h3>
              {(overview.topItems || []).map((it) => (
                <div key={it.itemName} className="flex justify-between text-xs border-b border-white/5 pb-2">
                  <span>{it.itemName} ({it.quantitySold}x)</span>
                  <span className="font-bold text-[#F5A623]">₹{Number(it.revenue).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#F5A623]/20 bg-[#24140D] p-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#F5A623]">Payment Mode Split</h3>
              {Object.entries(paymentSplit).map(([mode, amt]) => (
                <div key={mode} className="flex justify-between text-xs border-b border-white/5 pb-2">
                  <span>{mode}</span>
                  <span className="font-bold text-emerald-300">₹{Number(amt).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#F5A623]/20 bg-[#24140D] p-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#F5A623]">Order Types</h3>
              {Object.entries(orderTypes).map(([type, count]) => (
                <div key={type} className="flex justify-between text-xs border-b border-white/5 pb-2">
                  <span>{type}</span>
                  <span className="font-bold text-[#FAF3E8]">{count} orders</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: KOT BOARD & HANDI */}
      {activeTab === 'kot' && (
        <div className="space-y-6">
          {/* Dum Handi Switcher */}
          <div className="rounded-2xl border border-[#F5A623]/25 bg-[#24140D] p-5 space-y-3">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-[#F5A623]">
              <Flame className="h-5 w-5" /> Live Dum Handi Banner Control
            </div>
            <div className="grid gap-3 md:grid-cols-4">
              <select
                value={handiStatus}
                onChange={(e) => setHandiStatus(e.target.value)}
                className="rounded-xl border border-[#F5A623]/25 bg-[#1A0F0A] px-3 py-2 text-sm text-[#FAF3E8]"
              >
                <option value="FRESH_DUM_READY">FRESH_DUM_READY</option>
                <option value="HIGH_RUSH">HIGH_RUSH</option>
                <option value="SOLD_OUT">SOLD_OUT</option>
              </select>
              <input
                type="text"
                value={handiNote}
                onChange={(e) => setHandiNote(e.target.value)}
                className="md:col-span-2 rounded-xl border border-[#F5A623]/25 bg-[#1A0F0A] px-3 py-2 text-sm text-[#FAF3E8]"
              />
              <button
                onClick={handleHandiUpdate}
                className="rounded-xl bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#1A0F0A]"
              >
                Update Handi Banner
              </button>
            </div>
          </div>

          {/* Active KOT Tickets */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {kotQueue.map((order) => (
              <div key={order.id} className="rounded-2xl border border-[#F5A623]/25 bg-[#2D1910] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-[#F5A623]">{order.orderCode}</span>
                  <span className="rounded-full bg-[#D9381E] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {order.kotStatus}
                  </span>
                </div>
                <div className="text-xs text-[#FAF3E8]/75">
                  {order.customerName} · {order.orderType} · Est: {order.estimatedPrepMinutes}m
                </div>
                <div className="space-y-1 border-t border-white/10 pt-2 text-xs">
                  {(order.items || []).map((it, idx) => (
                    <div key={idx}>
                      {it.quantity}× {it.itemName} ({it.variantName}) [{it.spicePreference}]
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => advanceKot(order)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F5A623] py-2 text-xs font-bold text-[#1A0F0A]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Advance KOT Status
                </button>
              </div>
            ))}
          </div>

          {/* Pending Cash Orders */}
          {pendingOrders.length > 0 && (
            <div className="rounded-2xl border border-[#F5A623]/20 bg-[#24140D] p-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#F5A623]">Pending Counter / Cash Orders</h3>
              <div className="space-y-2">
                {pendingOrders.map((o) => (
                  <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1A0F0A] p-3 text-xs">
                    <span>
                      <strong className="text-[#F5A623]">{o.orderCode}</strong> · {o.customerName} · ₹{Number(o.grandTotal).toFixed(2)}
                    </span>
                    <button
                      onClick={() => handleCashConfirm(o.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-500"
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

      {/* TAB 3: MONTH-WISE EXCEL LEDGER */}
      {activeTab === 'ledger' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F5A623]/25 bg-[#24140D] p-4">
            <div className="flex flex-wrap gap-2">
              {ledgerMonths.map((m) => (
                <button
                  key={m.monthKey}
                  onClick={() => setSelectedMonth(m.monthKey)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition-all ${
                    selectedMonth === m.monthKey
                      ? 'border-[#F5A623] bg-[#F5A623] text-[#1A0F0A]'
                      : 'border-[#F5A623]/20 bg-[#1A0F0A] text-[#FAF3E8]'
                  }`}
                >
                  {m.monthKey} ({m.orderCount})
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={paymentLedgerApi.getExportAllXlsxUrl()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <Download className="h-3.5 w-3.5" /> All Months (.xlsx)
              </a>
              {selectedMonth && (
                <>
                  <a
                    href={paymentLedgerApi.getExportMonthXlsxUrl(selectedMonth)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5A623] px-3.5 py-2 text-xs font-bold text-[#1A0F0A]"
                  >
                    <Download className="h-3.5 w-3.5" /> {selectedMonth} (.xlsx)
                  </a>
                  <a
                    href={paymentLedgerApi.getExportMonthCsvUrl(selectedMonth)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#F5A623]/40 bg-[#1A0F0A] px-3.5 py-2 text-xs font-bold text-[#F5A623]"
                  >
                    <Download className="h-3.5 w-3.5" /> CSV
                  </a>
                </>
              )}
            </div>
          </div>

          {monthSummary && (
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-[#F5A623]/20 bg-[#2D1910] p-4">
                <div className="text-xs text-[#FAF3E8]/60">Gross Sales ({selectedMonth})</div>
                <div className="mt-1 text-xl font-bold text-[#F5A623]">₹{Number(monthSummary.grossSales).toFixed(2)}</div>
              </div>
              <div className="rounded-2xl border border-[#F5A623]/20 bg-[#2D1910] p-4">
                <div className="text-xs text-[#FAF3E8]/60">Subtotal</div>
                <div className="mt-1 text-xl font-bold text-[#FAF3E8]">₹{Number(monthSummary.subtotal).toFixed(2)}</div>
              </div>
              <div className="rounded-2xl border border-[#F5A623]/20 bg-[#2D1910] p-4">
                <div className="text-xs text-[#FAF3E8]/60">GST Collected</div>
                <div className="mt-1 text-xl font-bold text-[#FAF3E8]">₹{Number(monthSummary.gstCollected).toFixed(2)}</div>
              </div>
              <div className="rounded-2xl border border-[#F5A623]/20 bg-[#2D1910] p-4">
                <div className="text-xs text-[#FAF3E8]/60">₹1 Test Transactions</div>
                <div className="mt-1 text-xl font-bold text-emerald-300">{monthSummary.testTransactionsCount}</div>
              </div>
            </div>
          )}

          <div className="overflow-x-auto rounded-2xl border border-[#F5A623]/20 bg-[#24140D]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1A0F0A] text-[#F5A623]">
                <tr>
                  <th className="px-4 py-3">Order Code</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Subtotal</th>
                  <th className="px-4 py-3">GST</th>
                  <th className="px-4 py-3">Total Paid</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {monthEntries.map((e) => (
                  <tr key={e.id} className="hover:bg-[#2D1910]/60">
                    <td className="px-4 py-3 font-mono font-bold text-[#F5A623]">{e.orderCode}</td>
                    <td className="px-4 py-3">
                      {e.customerName}
                      <div className="text-[11px] text-[#FAF3E8]/50">{e.customerPhone}</div>
                    </td>
                    <td className="px-4 py-3">{e.orderType}</td>
                    <td className="px-4 py-3">{e.paymentMode}</td>
                    <td className="px-4 py-3">₹{Number(e.subtotal).toFixed(2)}</td>
                    <td className="px-4 py-3">₹{Number(e.gstAmount).toFixed(2)}</td>
                    <td className="px-4 py-3 font-bold text-emerald-300">₹{Number(e.grossTotal).toFixed(2)}</td>
                    <td className="px-4 py-3">{e.ledgerStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: MENU MANAGER */}
      {activeTab === 'menu' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateMenuItem}
            className="grid gap-3 rounded-2xl border border-[#F5A623]/25 bg-[#24140D] p-5 md:grid-cols-6"
          >
            <input
              required
              placeholder="Dish Name *"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              className="md:col-span-2 rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3 py-2 text-sm text-[#FAF3E8]"
            />
            <select
              value={newItem.category}
              onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
              className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3 py-2 text-sm text-[#FAF3E8]"
            >
              {['Biryanis', 'Starters', 'Curries', 'Breads', 'Combos', 'Desserts'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              required
              type="number"
              step="0.01"
              placeholder="Price (₹) *"
              value={newItem.basePrice}
              onChange={(e) => setNewItem({ ...newItem, basePrice: e.target.value })}
              className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3 py-2 text-sm text-[#FAF3E8]"
            />
            <label className="flex items-center gap-2 text-xs text-[#FAF3E8]/80 px-2">
              <input
                type="checkbox"
                checked={newItem.veg}
                onChange={(e) => setNewItem({ ...newItem, veg: e.target.checked })}
              />
              Veg Dish
            </label>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#F5A623] px-4 py-2 text-sm font-bold text-[#1A0F0A]"
            >
              <Plus className="h-4 w-4" /> Add Dish
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-[#F5A623]/20 bg-[#2D1910] p-4"
              >
                <div>
                  <div className="text-sm font-bold text-[#FAF3E8]">{item.name}</div>
                  <div className="text-xs text-[#FAF3E8]/60">
                    {item.category} · ₹{Number(item.basePrice).toFixed(2)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleAvailability(item)}
                    className={`rounded-lg p-1.5 ${item.available ? 'text-emerald-400' : 'text-amber-400'}`}
                    title="Toggle Stock"
                  >
                    {item.available ? <ToggleRight className="h-6 w-6" /> : <ToggleLeft className="h-6 w-6" />}
                  </button>
                  <button
                    onClick={() => handleDeleteMenuItem(item.id)}
                    className="rounded-lg p-1.5 text-red-400 hover:bg-[#1A0F0A]"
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
  );
}
