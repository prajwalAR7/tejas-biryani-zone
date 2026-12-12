import React, { useState } from 'react';
import { X, Search, Clock } from 'lucide-react';
import { cartOrderApi } from '../api/cartOrderApi';

export default function OrderTrackerModal({ isOpen, onClose, onNotify }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const q = query.trim();
      if (q.toUpperCase().startsWith('TBZ-')) {
        const order = await cartOrderApi.getOrderByCode(q);
        setResults([order]);
      } else {
        const list = await cartOrderApi.getOrdersByPhone(q);
        setResults(list);
      }
    } catch (err) {
      setResults([]);
      onNotify('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-[#F5A623]/30 bg-[#24140D] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#F5A623]/15 pb-3">
          <h3 className="font-display text-xl font-bold text-[#F5A623]">Track Order / Lookup Receipt</h3>
          <button onClick={onClose} className="rounded-lg p-1 text-[#FAF3E8]/70 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleLookup} className="mt-4 flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Order Code (TBZ-...) or Phone Number"
            className="flex-1 rounded-xl border border-[#F5A623]/25 bg-[#1A0F0A] px-3.5 py-2.5 text-sm text-[#FAF3E8] focus:border-[#F5A623] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-1.5 rounded-xl bg-[#F5A623] px-4 py-2.5 text-sm font-bold text-[#1A0F0A]"
          >
            <Search className="h-4 w-4" />
            {loading ? '...' : 'Find'}
          </button>
        </form>

        <div className="mt-4 max-h-80 space-y-3 overflow-y-auto">
          {results.map((order) => (
            <div key={order.id} className="rounded-2xl border border-[#F5A623]/20 bg-[#1A0F0A] p-4 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#F5A623]">{order.orderCode}</span>
                <span className="rounded-full bg-[#2D1910] px-2.5 py-0.5 font-semibold text-emerald-300 border border-emerald-500/30">
                  {order.status} · KOT: {order.kotStatus}
                </span>
              </div>
              <div className="text-[#FAF3E8]/80">
                {order.customerName} · {order.orderType} · ₹{Number(order.grandTotal).toFixed(2)}
              </div>
              <div className="flex items-center gap-1 text-[#FAF3E8]/55">
                <Clock className="h-3.5 w-3.5" /> Est. Prep: {order.estimatedPrepMinutes} mins
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
