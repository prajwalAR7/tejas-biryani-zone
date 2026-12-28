import React, { useState } from 'react';
import { X, User, ShieldCheck, Bike, LogIn, UserPlus } from 'lucide-react';
import { authDeliveryApi } from '../api/authDeliveryApi';
import BrandLogo from './BrandLogo';

const inputCls =
  'w-full rounded-xl border border-gray-200 bg-[#FAFAFA] px-4 py-2.5 text-sm text-[#141414] placeholder-gray-400 focus:border-[#D61C1C] focus:bg-white focus:outline-none transition-colors';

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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl border border-gray-100 bg-white text-[#141414] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative paper-surface px-6 pt-6 pb-5 text-center border-b border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white border border-gray-200 text-[#555] hover:bg-[#D61C1C] hover:border-[#D61C1C] hover:text-white transition-colors cursor-pointer"
            aria-label="Close login"
          >
            <X className="h-4 w-4" />
          </button>

          <BrandLogo />
          <h3 className="mt-2 font-dish text-xl font-bold text-[#141414]">
            {mode === 'customer_register'
              ? 'Create Your Account'
              : mode === 'staff_login'
                ? 'Staff & Rider Portal'
                : 'Welcome Back'}
          </h3>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            {mode === 'customer_register'
              ? 'Save addresses and reorder your favorite biryanis faster'
              : mode === 'staff_login'
                ? 'Sign in with admin, owner, or delivery credentials'
                : 'Sign in to track orders and manage saved addresses'}
          </p>
        </div>

        <div className="p-6">
          {/* Role Tabs */}
          <div className="grid grid-cols-3 gap-1.5 rounded-full bg-[#F3F4F6] p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setMode('customer_login')}
              className={`flex items-center justify-center gap-1 rounded-full py-2 transition-all cursor-pointer ${
                mode === 'customer_login'
                  ? 'bg-[#D61C1C] text-white shadow-sm'
                  : 'text-[#555] hover:text-[#141414]'
              }`}
            >
              <User className="h-3.5 w-3.5" /> Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('customer_register')}
              className={`flex items-center justify-center gap-1 rounded-full py-2 transition-all cursor-pointer ${
                mode === 'customer_register'
                  ? 'bg-[#D61C1C] text-white shadow-sm'
                  : 'text-[#555] hover:text-[#141414]'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" /> Sign Up
            </button>
            <button
              type="button"
              onClick={() => setMode('staff_login')}
              className={`flex items-center justify-center gap-1 rounded-full py-2 transition-all cursor-pointer ${
                mode === 'staff_login'
                  ? 'bg-[#141414] text-white shadow-sm'
                  : 'text-[#555] hover:text-[#141414]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Staff
            </button>
          </div>

          {mode === 'customer_register' ? (
            <form onSubmit={handleRegister} className="mt-5 space-y-3">
              <input
                required
                placeholder="Full Name *"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputCls}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="Username *"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={inputCls}
                />
                <input
                  required
                  placeholder="Phone *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputCls}
                />
              </div>
              <input
                type="password"
                required
                placeholder="Password *"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
              />
              <input
                placeholder="Email (optional)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
              />
              <textarea
                rows={2}
                placeholder="Saved Delivery Address (e.g. Vignana Nagar)"
                value={initialAddress}
                onChange={(e) => setInitialAddress(e.target.value)}
                className={inputCls}
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#D61C1C] py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(214,28,28,0.28)] hover:bg-[#B51616] disabled:opacity-50 transition-all cursor-pointer"
              >
                {loading ? 'Creating Account...' : 'Create Customer Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-5 space-y-3">
              {mode === 'staff_login' && (
                <div className="rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] p-3.5 space-y-2">
                  <div className="text-[11px] font-semibold text-[#6B7280]">
                    Quick-Fill Dev Credentials:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => quickFill('tejasadmin', 'admin@tejasbiriyani')}
                      className="rounded-full border border-gray-200 bg-white px-3 py-1 text-[11px] font-bold text-[#141414] hover:border-[#D61C1C] hover:text-[#D61C1C] transition-colors cursor-pointer"
                    >
                      Admin (tejasadmin)
                    </button>
                    <button
                      type="button"
                      onClick={() => quickFill('manjunathak', 'manjunathtejas')}
                      className="rounded-full border border-gray-200 bg-white px-3 py-1 text-[11px] font-bold text-[#141414] hover:border-[#D61C1C] hover:text-[#D61C1C] transition-colors cursor-pointer"
                    >
                      Owner (manjunathak)
                    </button>
                    <button
                      type="button"
                      onClick={() => quickFill('rider1', 'rider123')}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
                    >
                      <Bike className="h-3 w-3" /> Rider (rider1)
                    </button>
                  </div>
                </div>
              )}

              {mode === 'customer_login' && (
                <div className="rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] px-3.5 py-2.5 flex items-center justify-between text-[11px]">
                  <span className="text-[#6B7280]">
                    Demo Customer: <strong className="text-[#141414]">priyacustomer</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => quickFill('priyacustomer', 'customer123')}
                    className="rounded-full border border-gray-200 bg-white px-3 py-1 font-bold text-[#D61C1C] hover:bg-[#D61C1C] hover:text-white transition-colors cursor-pointer"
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
                className={inputCls}
              />
              <input
                type="password"
                required
                placeholder="Password *"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
              />
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D61C1C] py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(214,28,28,0.28)] hover:bg-[#B51616] disabled:opacity-50 transition-all cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
