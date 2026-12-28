import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Search,
  CheckCircle2,
  Circle,
  MapPin,
  Navigation,
  RefreshCw,
  ExternalLink,
  PackageSearch,
} from 'lucide-react';
import { cartOrderApi } from '../api/cartOrderApi';
import { authDeliveryApi } from '../api/authDeliveryApi';

export default function OrderTrackerModal({ isOpen, onClose, initialOrderCode, onNotify }) {
  const [query, setQuery] = useState(initialOrderCode || '');
  const [orders, setOrders] = useState([]);
  const [selectedTracking, setSelectedTracking] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadTrackingDetails = useCallback(async (orderId) => {
    try {
      const tracking = await authDeliveryApi.getOrderTracking(orderId);
      setSelectedTracking(tracking);
    } catch {
      // ignore
    }
  }, []);

  const performLookup = useCallback(
    async (qStr) => {
      const q = (qStr || '').trim();
      if (!q) return;
      setLoading(true);
      try {
        if (q.toUpperCase().startsWith('TBZ-')) {
          const order = await cartOrderApi.getOrderByCode(q);
          setOrders([order]);
          await loadTrackingDetails(order.id);
        } else {
          const list = await cartOrderApi.getOrdersByPhone(q);
          setOrders(list || []);
          if (list?.length > 0) {
            await loadTrackingDetails(list[0].id);
          } else {
            setSelectedTracking(null);
          }
        }
      } catch (err) {
        setOrders([]);
        setSelectedTracking(null);
        onNotify('error', err.message);
      } finally {
        setLoading(false);
      }
    },
    [loadTrackingDetails, onNotify]
  );

  useEffect(() => {
    if (isOpen && initialOrderCode) {
      setQuery(initialOrderCode);
      performLookup(initialOrderCode);
    }
  }, [isOpen, initialOrderCode, performLookup]);

  // Auto-poll live rider GPS every 8s while Out for Delivery
  useEffect(() => {
    if (!isOpen || !selectedTracking || selectedTracking.deliveryStage !== 'OUT_FOR_DELIVERY')
      return;
    const timer = setInterval(() => {
      loadTrackingDetails(selectedTracking.orderId);
    }, 8000);
    return () => clearInterval(timer);
  }, [isOpen, selectedTracking, loadTrackingDetails]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border border-gray-100 bg-white text-[#141414] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 paper-surface px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D61C1C]/10 text-[#D61C1C]">
              <PackageSearch className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-dish text-xl font-bold text-[#141414]">
                Live Order & Delivery Tracker
              </h3>
              <p className="text-[11px] text-[#6B7280]">Track by order code or phone number</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-gray-200 text-[#555] hover:bg-[#D61C1C] hover:border-[#D61C1C] hover:text-white transition-colors cursor-pointer"
            aria-label="Close tracker"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Lookup Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              performLookup(query);
            }}
            className="flex gap-2.5"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Order Code (e.g. TBZ-20261212-006) or Phone"
              className="flex-1 rounded-full border border-gray-200 bg-[#FAFAFA] px-5 py-2.5 text-sm text-[#141414] placeholder-gray-400 focus:border-[#D61C1C] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D61C1C] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(214,28,28,0.25)] hover:bg-[#B51616] disabled:opacity-50 transition-all cursor-pointer"
            >
              <Search className="h-4 w-4" />
              {loading ? '...' : 'Track'}
            </button>
          </form>

          {orders.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {orders.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => loadTrackingDetails(o.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-mono font-bold transition-all cursor-pointer ${
                    selectedTracking?.orderId === o.id
                      ? 'border-[#141414] bg-[#141414] text-white'
                      : 'border-gray-200 bg-white text-[#444] hover:border-[#D61C1C]'
                  }`}
                >
                  {o.orderCode}
                </button>
              ))}
            </div>
          )}

          {!selectedTracking && (
            <div className="rounded-2xl border border-gray-100 bg-[#FAF6F1] p-8 text-center">
              <PackageSearch className="mx-auto h-8 w-8 text-[#D61C1C]/70" />
              <p className="mt-2 text-sm font-bold text-[#141414]">Enter your order details above</p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Live kitchen preparation progress & rider GPS appear here instantly.
              </p>
            </div>
          )}

          {selectedTracking && (
            <div className="space-y-5">
              {/* Order Summary Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] p-4">
                <div>
                  <div className="font-mono text-base font-extrabold text-[#D61C1C]">
                    {selectedTracking.orderCode}
                  </div>
                  <div className="text-xs text-[#555] mt-0.5">
                    {selectedTracking.orderType} · Payment:{' '}
                    <span
                      className={
                        selectedTracking.paymentVerified
                          ? 'text-emerald-700 font-bold'
                          : 'text-amber-700 font-bold'
                      }
                    >
                      {selectedTracking.paymentStatus}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => loadTrackingDetails(selectedTracking.orderId)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#141414] hover:border-[#D61C1C] hover:text-[#D61C1C] transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Refresh
                </button>
              </div>

              {/* 5-Step Timeline */}
              <div className="rounded-2xl border border-gray-100 bg-[#FAFAFA] p-5 space-y-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#D61C1C]">
                  Delivery Milestone Progress
                </div>
                <div className="space-y-3">
                  {(selectedTracking.steps || []).map((step, idx) => (
                    <div key={step.stage} className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        {step.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="h-5 w-5 text-gray-300 shrink-0" />
                        )}
                        {idx < selectedTracking.steps.length - 1 && (
                          <div
                            className={`w-0.5 h-5 mt-1 ${
                              step.completed ? 'bg-emerald-500/50' : 'bg-gray-200'
                            }`}
                          />
                        )}
                      </div>
                      <div className="flex-1 pb-1">
                        <div
                          className={`text-sm font-bold ${
                            step.completed ? 'text-[#141414]' : 'text-gray-400'
                          }`}
                        >
                          {step.label}
                        </div>
                        {step.timestamp && (
                          <div className="text-[11px] text-[#6B7280]">
                            {new Date(step.timestamp).toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Customer Destination & Live Rider GPS */}
              <div className="grid gap-4 sm:grid-cols-2">
                {selectedTracking.customerDestination?.address && (
                  <div className="rounded-2xl border border-gray-100 bg-[#FAFAFA] p-4 text-xs space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-[#141414]">
                      <MapPin className="h-4 w-4 text-[#D61C1C]" /> Delivery Destination
                    </div>
                    <p className="text-[#555] leading-relaxed">
                      {selectedTracking.customerDestination.address}
                    </p>
                    {selectedTracking.customerDestination.googleMapsUrl && (
                      <a
                        href={selectedTracking.customerDestination.googleMapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#D61C1C] hover:underline font-semibold"
                      >
                        Open Destination Pin <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}

                {selectedTracking.riderTracking?.assignedDeliveryBoyName && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                      <Navigation className="h-4 w-4" /> Live Rider Tracking
                    </div>
                    <div className="text-[#141414]">
                      Rider: <strong>{selectedTracking.riderTracking.assignedDeliveryBoyName}</strong>
                    </div>
                    {selectedTracking.riderTracking.riderLat != null ? (
                      <>
                        <div className="font-mono text-[11px] text-emerald-800">
                          GPS: {selectedTracking.riderTracking.riderLat.toFixed(5)},{' '}
                          {selectedTracking.riderTracking.riderLng.toFixed(5)}
                        </div>
                        <a
                          href={selectedTracking.riderTracking.googleMapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                        >
                          Track Rider on Google Maps <ExternalLink className="h-3 w-3" />
                        </a>
                      </>
                    ) : (
                      <div className="text-emerald-700/80">Waiting for rider GPS ping...</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
