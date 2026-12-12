import React, { useState } from 'react';
import { X, User, ShieldCheck, Bike, LogIn, UserPlus } from 'lucide-react';
import { authDeliveryApi } from '../api/authDeliveryApi';

export default function AuthModal({ isOpen, onClose, onAuthSuccess, onNotify }) {
  const [mode, setMode] = useState('customer_login'); // customer_login, customer_register, staff_login
  const [loading, setLoading] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [initialAddress, setInitialAddress] = useState('');

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authDeliveryApi.login({ username, password });
      localStorage.setItem('tbz_auth_token', res.token);
      onAuthSuccess(res.user);
      onNotify('success', `Welcome back, ${res.user.fullName} (${res.user.role})!`);
      onClose();
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authDeliveryApi.register({
        username,
        password,
        fullName,
        phone,
        email: email || undefined,
        initialAddress: initialAddress || undefined,
      });
      localStorage.setItem('tbz_auth_token', res.token);
      onAuthSuccess(res.user);
      onNotify('success', `Account created! Welcome, ${res.user.fullName}`);
      onClose();
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-[#F5A623]/30 bg-[#24140D] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#F5A623]/15 pb-3">
          <h3 className="font-display text-xl font-bold text-[#F5A623]">
            Tejas Biryani Zone Account
          </h3>
          <button onClick={onClose} className="rounded-lg p-1 text-[#FAF3E8]/70 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Role Tabs */}
        <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-[#1A0F0A] p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('customer_login')}
            className={`flex items-center justify-center gap-1 rounded-lg py-2 ${
              mode === 'customer_login' ? 'bg-[#F5A623] text-[#1A0F0A]' : 'text-[#FAF3E8]/70'
            }`}
          >
            <User className="h-3.5 w-3.5" /> Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('customer_register')}
            className={`flex items-center justify-center gap-1 rounded-lg py-2 ${
              mode === 'customer_register' ? 'bg-[#F5A623] text-[#1A0F0A]' : 'text-[#FAF3E8]/70'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" /> Sign Up
          </button>
          <button
            type="button"
            onClick={() => setMode('staff_login')}
            className={`flex items-center justify-center gap-1 rounded-lg py-2 ${
              mode === 'staff_login' ? 'bg-[#D9381E] text-white' : 'text-[#FAF3E8]/70'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Staff
          </button>
        </div>

        {mode === 'customer_register' ? (
          <form onSubmit={handleRegister} className="mt-4 space-y-3">
            <input
              required
              placeholder="Full Name *"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3.5 py-2.5 text-sm text-[#FAF3E8]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                required
                placeholder="Username *"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3.5 py-2.5 text-sm text-[#FAF3E8]"
              />
              <input
                required
                placeholder="Phone *"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3.5 py-2.5 text-sm text-[#FAF3E8]"
              />
            </div>
            <input
              type="password"
              required
              placeholder="Password *"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3.5 py-2.5 text-sm text-[#FAF3E8]"
            />
            <input
              placeholder="Email (optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3.5 py-2.5 text-sm text-[#FAF3E8]"
            />
            <textarea
              rows={2}
              placeholder="Saved Delivery Address (e.g. Vignana Nagar)"
              value={initialAddress}
              onChange={(e) => setInitialAddress(e.target.value)}
              className="w-full rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3.5 py-2 text-sm text-[#FAF3E8]"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#F5A623] py-3 text-sm font-bold text-[#1A0F0A] hover:bg-[#f7b547]"
            >
              {loading ? 'Creating Account...' : 'Create Customer Account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="mt-4 space-y-3">
            {mode === 'staff_login' && (
              <div className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] p-3 space-y-2">
                <div className="text-[11px] text-[#FAF3E8]/65">Quick-Fill Dev Credentials:</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => quickFill('tejasadmin', 'admin@tejasbiriyani')}
                    className="rounded-lg bg-[#2D1910] border border-[#F5A623]/30 px-2.5 py-1 text-[11px] font-bold text-[#F5A623]"
                  >
                    Admin (tejasadmin)
                  </button>
                  <button
                    type="button"
                    onClick={() => quickFill('manjunathak', 'manjunathtejas')}
                    className="rounded-lg bg-[#2D1910] border border-[#F5A623]/30 px-2.5 py-1 text-[11px] font-bold text-[#F5A623]"
                  >
                    Owner (manjunathak)
                  </button>
                  <button
                    type="button"
                    onClick={() => quickFill('rider1', 'rider123')}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#2D1910] border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold text-emerald-300"
                  >
                    <Bike className="h-3 w-3" /> Rider (rider1)
                  </button>
                </div>
              </div>
            )}

            {mode === 'customer_login' && (
              <div className="rounded-xl border border-[#F5A623]/15 bg-[#1A0F0A] p-2.5 flex items-center justify-between text-[11px]">
                <span className="text-[#FAF3E8]/65">Demo Customer: priyacustomer</span>
                <button
                  type="button"
                  onClick={() => quickFill('priyacustomer', 'customer123')}
                  className="rounded-lg bg-[#2D1910] px-2 py-1 font-bold text-[#F5A623]"
                >
                  Fill Demo
                </button>
              </div>
            )}

            <input
              required
              placeholder="Username *"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3.5 py-2.5 text-sm text-[#FAF3E8]"
            />
            <input
              type="password"
              required
              placeholder="Password *"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3.5 py-2.5 text-sm text-[#FAF3E8]"
            />
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5A623] py-3 text-sm font-bold text-[#1A0F0A] hover:bg-[#f7b547]"
            >
              <LogIn className="h-4 w-4" />
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
