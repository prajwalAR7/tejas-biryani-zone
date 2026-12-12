import React, { useState, useEffect, useCallback } from 'react';
import { X, Search, CheckCircle2, Circle, MapPin, Navigation, RefreshCw, ExternalLink } from 'lucide-react';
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

  const performLookup = useCallback(async (qStr) => {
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
  }, [loadTrackingDetails, onNotify]);

  useEffect(() => {
    if (isOpen && initialOrderCode) {
      setQuery(initialOrderCode);
      performLookup(initialOrderCode);
    }
  }, [isOpen, initialOrderCode, performLookup]);

  // Auto-poll live rider GPS every 8s while Out for Delivery
  useEffect(() => {
    if (!isOpen || !selectedTracking || selectedTracking.deliveryStage !== 'OUT_FOR_DELIVERY') return;
    const timer = setInterval(() => {
      loadTrackingDetails(selectedTracking.orderId);
    }, 8000);
    return () => clearInterval(timer);
  }, [isOpen, selectedTracking, loadTrackingDetails]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border border-[#F5A623]/30 bg-[#24140D] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#F5A623]/15 px-6 py-4">
          <h3 className="font-display text-xl font-bold text-[#F5A623]">
            Live Order & Delivery Tracker
          </h3>
          <button onClick={onClose} className="rounded-lg p-1 text-[#FAF3E8]/70 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              performLookup(query);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Order Code (e.g. TBZ-20261212-006) or Phone"
              className="flex-1 rounded-xl border border-[#F5A623]/25 bg-[#1A0F0A] px-3.5 py-2.5 text-sm text-[#FAF3E8] focus:border-[#F5A623] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-1.5 rounded-xl bg-[#F5A623] px-4 py-2.5 text-sm font-bold text-[#1A0F0A]"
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
                  onClick={() => loadTrackingDetails(o.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-mono font-bold ${
                    selectedTracking?.orderId === o.id
                      ? 'border-[#F5A623] bg-[#F5A623] text-[#1A0F0A]'
                      : 'border-[#F5A623]/20 bg-[#1A0F0A] text-[#FAF3E8]'
                  }`}
                >
                  {o.orderCode}
                </button>
              ))}
            </div>
          )}

          {selectedTracking && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F5A623]/20 bg-[#1A0F0A] p-4">
                <div>
                  <div className="font-mono text-base font-bold text-[#F5A623]">
                    {selectedTracking.orderCode}
                  </div>
                  <div className="text-xs text-[#FAF3E8]/70 mt-0.5">
                    {selectedTracking.orderType} · Payment:{' '}
                    <span className={selectedTracking.paymentVerified ? 'text-emerald-300 font-bold' : 'text-amber-300'}>
                      {selectedTracking.paymentStatus}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => loadTrackingDetails(selectedTracking.orderId)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#F5A623]/30 px-3 py-1.5 text-xs font-bold text-[#F5A623] hover:bg-[#2D1910]"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Refresh
                </button>
              </div>

              {/* Flipkart-style 5-Step Timeline */}
              <div className="rounded-2xl border border-[#F5A623]/20 bg-[#1A0F0A] p-5 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#F5A623]">
                  Delivery Milestone Progress
                </div>
                <div className="space-y-3">
                  {(selectedTracking.steps || []).map((step, idx) => (
                    <div key={step.stage} className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        {step.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="h-5 w-5 text-[#FAF3E8]/25 shrink-0" />
                        )}
                        {idx < selectedTracking.steps.length - 1 && (
                          <div className={`w-0.5 h-5 mt-1 ${step.completed ? 'bg-emerald-400/60' : 'bg-white/10'}`} />
                        )}
                      </div>
                      <div className="flex-1 pb-1">
                        <div className={`text-sm font-bold ${step.completed ? 'text-[#FAF3E8]' : 'text-[#FAF3E8]/45'}`}>
                          {step.label}
                        </div>
                        {step.timestamp && (
                          <div className="text-[11px] text-[#FAF3E8]/55">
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
                  <div className="rounded-2xl border border-[#F5A623]/20 bg-[#1A0F0A] p-4 text-xs space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-[#F5A623]">
                      <MapPin className="h-4 w-4" /> Delivery Destination
                    </div>
                    <p className="text-[#FAF3E8]/80">{selectedTracking.customerDestination.address}</p>
                    {selectedTracking.customerDestination.googleMapsUrl && (
                      <a
                        href={selectedTracking.customerDestination.googleMapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#F5A623] hover:underline font-semibold"
                      >
                        Open Destination Pin <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}

                {selectedTracking.riderTracking?.assignedDeliveryBoyName && (
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                      <Navigation className="h-4 w-4" /> Live Rider Tracking
                    </div>
                    <div className="text-[#FAF3E8]">
                      Rider: <strong>{selectedTracking.riderTracking.assignedDeliveryBoyName}</strong>
                    </div>
                    {selectedTracking.riderTracking.riderLat != null ? (
                      <>
                        <div className="font-mono text-[11px] text-emerald-200">
                          GPS: {selectedTracking.riderTracking.riderLat.toFixed(5)},{' '}
                          {selectedTracking.riderTracking.riderLng.toFixed(5)}
                        </div>
                        <a
                          href={selectedTracking.riderTracking.googleMapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-emerald-300 hover:underline"
                        >
                          Track Rider on Google Maps <ExternalLink className="h-3 w-3" />
                        </a>
                      </>
                    ) : (
                      <div className="text-[#FAF3E8]/60">Waiting for rider GPS ping...</div>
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
