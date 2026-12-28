import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Bike,
  MapPin,
  Navigation,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Radio,
  Square,
} from 'lucide-react';
import { authDeliveryApi } from '../api/authDeliveryApi';

function ConsoleBanner({ eyebrow, title, accent, subtitle }) {
  return (
    <section className="relative overflow-hidden paper-surface pt-10 pb-14 sm:pt-12 sm:pb-16">
      <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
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
      <div className="w-full bg-white">
        <ConsoleBanner
          eyebrow="Fleet Operations"
          title="Delivery Rider"
          accent="Console"
          subtitle="View assigned orders, navigate to customers, and broadcast live GPS updates."
        />
        <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
          <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-[0_18px_45px_rgba(0,0,0,0.06)]">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D61C1C]/10 text-[#D61C1C]">
              <Bike className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-dish text-2xl font-bold text-[#141414]">
              Rider Sign In Required
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">
              Sign in with your Delivery account (e.g.{' '}
              <span className="font-mono font-bold text-[#D61C1C]">rider1</span>) to view assigned
              orders and share live GPS.
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-6 w-full rounded-full bg-[#D61C1C] py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(214,28,28,0.28)] hover:bg-[#B51616] transition-all cursor-pointer"
            >
              Sign In as Delivery Rider
            </button>
          </div>
        </div>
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
    <div className="w-full bg-white">
      <ConsoleBanner
        eyebrow="Fleet Operations"
        title="Delivery"
        accent="Console"
        subtitle={`${currentUser.fullName} · ${currentUser.vehicleInfo || 'Vignana Nagar Delivery Fleet'}`}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
        {/* Status Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D61C1C]/10 text-[#D61C1C]">
              <Bike className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-extrabold text-[#141414]">
                {orders.length} Assigned {orders.length === 1 ? 'Order' : 'Orders'}
              </div>
              <div className="text-xs text-[#6B7280]">
                {sharingOrderId ? 'Live GPS broadcasting active' : 'Tap Start Live Location to broadcast GPS'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={loadAssigned}
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-[#141414] hover:border-[#D61C1C] hover:text-[#D61C1C] transition-colors cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {/* Orders Grid */}
        {orders.length === 0 ? (
          <div className="rounded-3xl border border-gray-100 bg-[#FAFAFA] p-12 text-center">
            <Bike className="mx-auto h-10 w-10 text-gray-300" />
            <p className="mt-3 text-sm font-bold text-[#141414]">No orders assigned yet</p>
            <p className="mt-1 text-xs text-[#6B7280]">
              Ask Admin/Owner to assign a delivery order to your account.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_12px_32px_rgba(0,0,0,0.05)] space-y-4 hover:border-red-100 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-base font-extrabold text-[#D61C1C]">
                    {order.orderCode}
                  </span>
                  <span className="rounded-full bg-[#141414] px-3 py-1 text-[11px] font-bold text-white">
                    {order.deliveryStage}
                  </span>
                </div>

                <div className="text-xs space-y-1.5 text-[#555]">
                  <div>
                    <strong className="text-[#141414]">{order.customerName}</strong> ·{' '}
                    {order.customerPhone} ·{' '}
                    <strong className="text-[#D61C1C]">
                      ₹{Number(order.grandTotal).toFixed(2)}
                    </strong>
                  </div>
                  {order.deliveryAddress && (
                    <div className="flex items-start gap-1.5 text-[#555]">
                      <MapPin className="h-3.5 w-3.5 text-[#D61C1C] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{order.deliveryAddress}</span>
                    </div>
                  )}
                  {order.latitude != null && (
                    <a
                      href={`https://maps.google.com/?q=${order.latitude},${order.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#D61C1C] font-semibold hover:underline"
                    >
                      Navigate to Customer Pin <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {/* Live GPS Controls */}
                <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-100">
                  {sharingOrderId === order.id ? (
                    <button
                      type="button"
                      onClick={stopLiveSharing}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#D61C1C] px-4 py-2 text-xs font-bold text-white hover:bg-[#B51616] transition-colors cursor-pointer"
                    >
                      <Square className="h-3.5 w-3.5" /> Stop GPS Sharing
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startLiveSharing(order.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                    >
                      <Radio className="h-3.5 w-3.5" /> Start Live Location
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => simulateGpsPing(order.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-[#FAFAFA] px-4 py-2 text-xs font-bold text-[#141414] hover:border-[#141414] transition-colors cursor-pointer"
                  >
                    <Navigation className="h-3.5 w-3.5 text-[#D61C1C]" /> Test GPS Ping
                  </button>
                </div>

                {/* Delivery Stage Buttons */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => updateStage(order.id, 'OUT_FOR_DELIVERY')}
                    className="rounded-full border border-[#141414] bg-white py-2.5 text-xs font-bold text-[#141414] hover:bg-[#141414] hover:text-white transition-colors cursor-pointer"
                  >
                    Out for Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStage(order.id, 'DELIVERED')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#D61C1C] py-2.5 text-xs font-bold text-white hover:bg-[#B51616] transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mark Delivered
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
