import React, { useState, useEffect } from 'react';
import { X, MapPin, Package, Plus, LogOut } from 'lucide-react';
import { authDeliveryApi } from '../api/authDeliveryApi';
import { cartOrderApi } from '../api/cartOrderApi';

export default function CustomerAccountModal({
  isOpen,
  onClose,
  user,
  onUserUpdated,
  onLogout,
  onTrackOrder,
  onNotify,
}) {
  const [newAddress, setNewAddress] = useState('');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!isOpen || !user?.phone) return;
    cartOrderApi
      .getOrdersByPhone(user.phone)
      .then((list) => setOrders(list || []))
      .catch(() => setOrders([]));
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddress.trim()) return;
    try {
      const updated = await authDeliveryApi.addAddress(newAddress.trim());
      onUserUpdated(updated);
      setNewAddress('');
      onNotify('success', 'Address saved to your profile!');
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl border border-[#F5A623]/30 bg-[#24140D] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#F5A623]/15 px-6 py-4">
          <div>
            <h3 className="font-display text-xl font-bold text-[#F5A623]">{user.fullName}</h3>
            <p className="text-xs text-[#FAF3E8]/65">
              @{user.username} · {user.phone} · Role: {user.role}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 px-3 py-1.5 text-xs font-bold text-red-300 hover:bg-red-500/10"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
            <button onClick={onClose} className="rounded-lg p-1 text-[#FAF3E8]/70 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Saved Addresses */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#F5A623]">
              <MapPin className="h-4 w-4" /> Saved Delivery Addresses
            </div>
            <div className="space-y-2">
              {(user.savedAddresses || []).length === 0 ? (
                <p className="text-xs text-[#FAF3E8]/55">No saved addresses yet.</p>
              ) : (
                user.savedAddresses.map((addr, idx) => (
                  <div key={idx} className="rounded-xl border border-[#F5A623]/15 bg-[#1A0F0A] px-3.5 py-2.5 text-xs">
                    {addr}
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleAddAddress} className="flex gap-2">
              <input
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                placeholder="Add new Vignana Nagar / Bengaluru address..."
                className="flex-1 rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3 py-2 text-xs text-[#FAF3E8]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-[#F5A623] px-3.5 py-2 text-xs font-bold text-[#1A0F0A]"
              >
                <Plus className="h-3.5 w-3.5" /> Save
              </button>
            </form>
          </div>

          {/* My Orders */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#F5A623]">
              <Package className="h-4 w-4" /> My Orders ({orders.length})
            </div>
            <div className="space-y-2.5">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F5A623]/15 bg-[#1A0F0A] p-3.5 text-xs"
                >
                  <div>
                    <div className="font-mono font-bold text-[#F5A623]">{o.orderCode}</div>
                    <div className="text-[#FAF3E8]/75 mt-0.5">
                      {o.orderType} · ₹{Number(o.grandTotal).toFixed(2)} · Stage:{' '}
                      <span className="font-semibold text-emerald-300">{o.deliveryStage}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      onTrackOrder(o.orderCode);
                    }}
                    className="rounded-xl bg-[#2D1910] border border-[#F5A623]/40 px-3 py-1.5 font-bold text-[#F5A623] hover:bg-[#F5A623] hover:text-[#1A0F0A]"
                  >
                    Track Live
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
