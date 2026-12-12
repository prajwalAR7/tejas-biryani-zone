import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Bike, MapPin, Navigation, CheckCircle2, ExternalLink, RefreshCw, Radio, Square } from 'lucide-react';
import { authDeliveryApi } from '../api/authDeliveryApi';

export default function DeliveryPortal({ currentUser, onOpenAuth, onNotify }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sharingOrderId, setSharingOrderId] = useState(null);
  const watchIdRef = useRef(null);

  const loadAssigned = useCallback(async () => {
    if (!currentUser || !['DELIVERY', 'ADMIN', 'OWNER'].includes(currentUser.role)) return;
    setLoading(true);
    try {
      const list = await authDeliveryApi.getMyAssignedOrders();
      setOrders(list || []);
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setLoading(false);
    }
  }, [currentUser, onNotify]);

  useEffect(() => {
    loadAssigned();
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [loadAssigned]);

  if (!currentUser || !['DELIVERY', 'ADMIN', 'OWNER'].includes(currentUser.role)) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-[#F5A623]/30 bg-[#24140D] p-8 text-center shadow-2xl">
        <Bike className="mx-auto h-12 w-12 text-[#F5A623]" />
        <h2 className="mt-4 font-display text-2xl font-bold text-[#FAF3E8]">
          Delivery Rider Console
        </h2>
        <p className="mt-2 text-xs text-[#FAF3E8]/65">
          Sign in with your Delivery account (e.g. <span className="font-mono text-[#F5A623]">rider1</span>) to view assigned orders and share live GPS.
        </p>
        <button
          onClick={onOpenAuth}
          className="mt-5 w-full rounded-xl bg-[#F5A623] py-3 text-sm font-bold text-[#1A0F0A]"
        >
          Sign In as Delivery Rider
        </button>
      </div>
    );
  }

  const startLiveSharing = (orderId) => {
    if (!navigator.geolocation) {
      onNotify('error', 'Geolocation not supported in this browser');
      return;
    }
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    setSharingOrderId(orderId);
    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        try {
          await authDeliveryApi.sendRiderLocation(orderId, {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            heading: pos.coords.heading || 0,
            speed: pos.coords.speed || 0,
          });
          loadAssigned();
        } catch {
          // ignore transient ping errors
        }
      },
      (err) => onNotify('error', 'GPS error: ' + err.message),
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    onNotify('success', 'Live GPS location sharing started!');
  };

  const stopLiveSharing = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setSharingOrderId(null);
    onNotify('success', 'Stopped live GPS sharing');
  };

  const simulateGpsPing = async (orderId) => {
    try {
      const lat = 12.9716 + (Math.random() - 0.5) * 0.004;
      const lng = 77.6745 + (Math.random() - 0.5) * 0.004;
      await authDeliveryApi.sendRiderLocation(orderId, {
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lng.toFixed(6)),
        heading: 90,
        speed: 24,
      });
      onNotify('success', `Sent GPS ping (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
      loadAssigned();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const updateStage = async (orderId, deliveryStage) => {
    try {
      await authDeliveryApi.updateDeliveryStage(orderId, { deliveryStage });
      onNotify('success', `Order marked ${deliveryStage}`);
      loadAssigned();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F5A623]/20 bg-[#24140D] p-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#FAF3E8]">
            Delivery Console · {currentUser.fullName}
          </h2>
          <p className="text-xs text-[#FAF3E8]/60">
            {currentUser.vehicleInfo || 'Vignana Nagar Delivery Fleet'} · {orders.length} assigned orders
          </p>
        </div>
        <button
          onClick={loadAssigned}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#F5A623]/30 px-3.5 py-2 text-xs font-bold text-[#F5A623] hover:bg-[#1A0F0A]"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-[#F5A623]/15 bg-[#24140D] p-10 text-center text-sm text-[#FAF3E8]/60">
          No delivery orders assigned to you yet. Ask Admin/Owner to assign an order.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {orders.map((order) => (
            <div key={order.id} className="rounded-2xl border border-[#F5A623]/25 bg-[#2D1910] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-bold text-[#F5A623]">{order.orderCode}</span>
                <span className="rounded-full bg-[#D9381E] px-3 py-0.5 text-xs font-bold text-white">
                  {order.deliveryStage}
                </span>
              </div>

              <div className="text-xs space-y-1 text-[#FAF3E8]/85">
                <div>
                  <strong>{order.customerName}</strong> · {order.customerPhone} · ₹{Number(order.grandTotal).toFixed(2)}
                </div>
                {order.deliveryAddress && (
                  <div className="flex items-start gap-1.5 text-[#FAF3E8]/75">
                    <MapPin className="h-3.5 w-3.5 text-[#F5A623] shrink-0 mt-0.5" />
                    <span>{order.deliveryAddress}</span>
                  </div>
                )}
                {order.latitude != null && (
                  <a
                    href={`https://maps.google.com/?q=${order.latitude},${order.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#F5A623] font-semibold hover:underline"
                  >
                    Navigate to Customer Pin <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              {/* Live GPS Controls */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                {sharingOrderId === order.id ? (
                  <button
                    onClick={stopLiveSharing}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white"
                  >
                    <Square className="h-3.5 w-3.5" /> Stop GPS Sharing
                  </button>
                ) : (
                  <button
                    onClick={() => startLiveSharing(order.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                  >
                    <Radio className="h-3.5 w-3.5" /> Start Live Location Sharing
                  </button>
                )}

                <button
                  onClick={() => simulateGpsPing(order.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#F5A623]/40 bg-[#1A0F0A] px-3 py-2 text-xs font-bold text-[#F5A623]"
                >
                  <Navigation className="h-3.5 w-3.5" /> Test GPS Ping
                </button>
              </div>

              {/* Delivery Stage Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => updateStage(order.id, 'OUT_FOR_DELIVERY')}
                  className="rounded-xl border border-[#F5A623]/40 bg-[#1A0F0A] py-2 text-xs font-bold text-[#F5A623] hover:bg-[#F5A623] hover:text-[#1A0F0A]"
                >
                  Mark Out for Delivery
                </button>
                <button
                  onClick={() => updateStage(order.id, 'DELIVERED')}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#F5A623] py-2 text-xs font-bold text-[#1A0F0A]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mark Delivered
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
