import React, { useState, useEffect } from 'react';
import { X, Trash2, Plus, Minus, Tag, CreditCard, Zap, CheckCircle2, Receipt, Loader2, QrCode, ExternalLink, Copy, MapPin } from 'lucide-react';
import { cartOrderApi } from '../api/cartOrderApi';
import { paymentLedgerApi } from '../api/paymentLedgerApi';

const UPI_ID = '9019722495@ybl';
const MERCHANT_NAME = 'Tejas Biryani Zone';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  currentUser,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onTrackOrder,
  onNotify,
}) {
  const [orderType, setOrderType] = useState('TAKEAWAY');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [quote, setQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [locationNotes, setLocationNotes] = useState('');
  const [deliveryPinLabel, setDeliveryPinLabel] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (currentUser) {
      if (!customerName && currentUser.fullName) setCustomerName(currentUser.fullName);
      if (!customerPhone && currentUser.phone) setCustomerPhone(currentUser.phone);
      if (!deliveryAddress && currentUser.savedAddresses?.length > 0) {
        setDeliveryAddress(currentUser.savedAddresses[0]);
      }
    }
  }, [currentUser, customerName, customerPhone, deliveryAddress]);

  useEffect(() => {
    if (!isOpen || cartItems.length === 0) {
      setQuote(null);
      return;
    }
    let cancelled = false;
    const fetchQuote = async () => {
      setQuoteLoading(true);
      try {
        const res = await cartOrderApi.quoteCart({
          orderType,
          promoCode: appliedPromo || undefined,
          items: cartItems.map((i) => ({
            menuItemId: i.menuItemId,
            variantName: i.variantName,
            quantity: i.quantity,
            spicePreference: i.spicePreference,
          })),
        });
        if (!cancelled) setQuote(res);
      } catch {
        // Fallback local calculation if backend is offline
        if (!cancelled) {
          const subtotal = cartItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
          const onlyTest = cartItems.every((i) => i.isTestItem);
          const pkg = onlyTest || orderType === 'DINE_IN' ? 0 : 20;
          const del = onlyTest || orderType !== 'DELIVERY' || subtotal >= 500 ? 0 : 30;
          const gst = onlyTest ? 0 : Number((subtotal * 0.05).toFixed(2));
          setQuote({
            subtotal,
            discountAmount: 0,
            packagingFee: pkg,
            deliveryFee: del,
            gstAmount: gst,
            grandTotal: subtotal + pkg + del + gst,
            containsOnlyTestItem: onlyTest,
          });
        }
      } finally {
        if (!cancelled) setQuoteLoading(false);
      }
    };
    fetchQuote();
    return () => {
      cancelled = true;
    };
  }, [isOpen, cartItems, orderType, appliedPromo]);

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    try {
      const res = await cartOrderApi.applyPromo({
        orderType,
        promoCode: promoCode.trim(),
        items: cartItems.map((i) => ({
          menuItemId: i.menuItemId,
          variantName: i.variantName,
          quantity: i.quantity,
          spicePreference: i.spicePreference,
        })),
      });
      setQuote(res);
      if (res.promoApplied) {
        setAppliedPromo(promoCode.trim());
        onNotify('success', res.promoMessage || 'Promo applied!');
      } else {
        onNotify('error', res.promoMessage || 'Promo not applicable');
      }
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleUseMyGps = () => {
    if (!navigator.geolocation) {
      onNotify('error', 'Geolocation is not supported by your browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        setDeliveryPinLabel('Current GPS Pin');
        if (!deliveryAddress.trim()) {
          setDeliveryAddress(`GPS Pin (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}), Bengaluru`);
        }
        onNotify('success', 'GPS location captured for delivery!');
      },
      (err) => onNotify('error', 'Unable to capture GPS: ' + err.message),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const createPendingOrder = async () => {
    if (!customerName.trim() || !customerPhone.trim()) {
      throw new Error('Please enter customer name and phone number');
    }
    if (orderType === 'DELIVERY' && !deliveryAddress.trim()) {
      throw new Error('Please enter delivery address for DELIVERY orders');
    }
    return cartOrderApi.createOrder({
      customerId: currentUser?.id || undefined,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      orderType,
      deliveryAddress: deliveryAddress.trim() || undefined,
      latitude: latitude || undefined,
      longitude: longitude || undefined,
      locationNotes: locationNotes.trim() || undefined,
      deliveryPinLabel: deliveryPinLabel.trim() || undefined,
      tableNumber: tableNumber.trim() || undefined,
      promoCode: appliedPromo || undefined,
      notes: notes.trim() || undefined,
      items: cartItems.map((i) => ({
        menuItemId: i.menuItemId,
        variantName: i.variantName,
        quantity: i.quantity,
        spicePreference: i.spicePreference,
      })),
    });
  };

  const handleSimulatePayment = async () => {
    setSubmitting(true);
    try {
      const order = await createPendingOrder();
      const payRes = await paymentLedgerApi.simulateSuccess(order.id);
      const rec = await cartOrderApi.getReceipt(order.id);
      setReceipt(rec);
      onClearCart();
      onNotify('success', `Order ${payRes.orderCode} PAID & logged to ${payRes.monthKey} ledger!`);
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRazorpayCheckout = async () => {
    setSubmitting(true);
    try {
      const order = await createPendingOrder();
      const rzpData = await paymentLedgerApi.createRazorpayOrder(order.id);

      if (rzpData.simulated || !window.Razorpay) {
        // Fallback to verify simulated order directly
        const verifyRes = await paymentLedgerApi.verifyRazorpay({
          orderId: order.id,
          razorpayOrderId: rzpData.razorpayOrderId,
          razorpayPaymentId: 'pay_sim_' + Date.now(),
          razorpaySignature: 'sim_sig',
          paymentMode: rzpData.amountInRupees === 1 ? 'TEST' : 'RAZORPAY_UPI',
        });
        const rec = await cartOrderApi.getReceipt(order.id);
        setReceipt(rec);
        onClearCart();
        onNotify('success', `Razorpay Test Order ${verifyRes.orderCode} verified & logged!`);
        return;
      }

      const options = {
        key: rzpData.razorpayKeyId,
        amount: rzpData.amountInPaise,
        currency: rzpData.currency,
        name: 'Tejas Biryani Zone',
        description: `Order ${rzpData.orderCode}`,
        order_id: rzpData.razorpayOrderId,
        prefill: { name: customerName, contact: customerPhone },
        theme: { color: '#F5A623' },
        handler: async (response) => {
          try {
            const verifyRes = await paymentLedgerApi.verifyRazorpay({
              orderId: order.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              paymentMode: 'RAZORPAY_UPI',
            });
            const rec = await cartOrderApi.getReceipt(order.id);
            setReceipt(rec);
            onClearCart();
            onNotify('success', `Payment verified! Order ${verifyRes.orderCode} logged.`);
          } catch (e) {
            onNotify('error', e.message);
          }
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#F5A623]/25 bg-[#1A0F0A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F5A623]/20 bg-[#24140D] px-5 py-4">
          <h3 className="font-display text-xl font-bold text-[#F5A623]">
            {receipt ? 'Digital Receipt' : 'Your Biryani Cart'}
          </h3>
          <button
            onClick={() => {
              setReceipt(null);
              onClose();
            }}
            className="rounded-lg p-1.5 text-[#FAF3E8]/70 hover:bg-[#2D1910] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Receipt View */}
        {receipt ? (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
              <div className="mt-2 font-display text-lg font-bold text-[#FAF3E8]">
                Order Confirmed & Paid!
              </div>
              <div className="text-xs text-emerald-300 font-mono mt-1">{receipt.orderCode}</div>
              <div className="mt-1 text-xs text-[#FAF3E8]/70">
                Logged to Month Ledger: <span className="font-bold text-[#F5A623]">{receipt.monthKey}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#F5A623]/20 bg-[#24140D] p-4 space-y-2 text-sm">
              <div className="flex items-center gap-2 font-bold text-[#F5A623]">
                <Receipt className="h-4 w-4" />
                {receipt.restaurant}
              </div>
              <div className="text-xs text-[#FAF3E8]/60">{receipt.address}</div>
              <div className="border-t border-[#F5A623]/15 pt-2 space-y-1.5">
                {(receipt.items || []).map((it, idx) => (
                  <div key={idx} className="flex justify-between text-xs">
                    <span>
                      {it.quantity}x {it.itemName} ({it.variantName})
                    </span>
                    <span className="font-semibold">₹{Number(it.lineTotal).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-[#F5A623]/15 pt-2 space-y-1 text-xs text-[#FAF3E8]/80">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{Number(receipt.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Packaging + Delivery</span>
                  <span>₹{(Number(receipt.packagingFee) + Number(receipt.deliveryFee)).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST</span>
                  <span>₹{Number(receipt.gstAmount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#F5A623] pt-1 border-t border-[#F5A623]/15">
                  <span>Total Paid ({receipt.paymentMode})</span>
                  <span>₹{Number(receipt.grandTotal).toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              {onTrackOrder && (
                <button
                  onClick={() => {
                    const code = receipt.orderCode;
                    setReceipt(null);
                    onClose();
                    onTrackOrder(code);
                  }}
                  className="flex-1 rounded-xl border border-[#F5A623] bg-[#2D1910] py-3 text-sm font-bold text-[#F5A623]"
                >
                  Track Live
                </button>
              )}
              <button
                onClick={() => {
                  setReceipt(null);
                  onClose();
                }}
                className="flex-1 rounded-xl bg-[#F5A623] py-3 text-sm font-bold text-[#1A0F0A]"
              >
                Done
              </button>
            </div>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-[#FAF3E8]/60">
            <p className="text-base font-medium">Your cart is empty.</p>
            <p className="mt-1 text-xs">Add Biryanis, Starters, or try the ₹1 Test Chocolate!</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Cart Items */}
            <div className="space-y-3">
              {cartItems.map((item, idx) => (
                <div
                  key={`${item.menuItemId}-${item.variantName}-${item.spicePreference}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#F5A623]/15 bg-[#2D1910] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[#FAF3E8]">{item.itemName}</div>
                    <div className="text-xs text-[#FAF3E8]/60">
                      {item.variantName} · {item.spicePreference} · ₹{Number(item.unitPrice).toFixed(2)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onUpdateQty(idx, item.quantity - 1)}
                      className="rounded-lg border border-[#F5A623]/30 p-1 text-[#F5A623] hover:bg-[#1A0F0A]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQty(idx, item.quantity + 1)}
                      className="rounded-lg border border-[#F5A623]/30 p-1 text-[#F5A623] hover:bg-[#1A0F0A]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onRemoveItem(idx)}
                      className="ml-1 text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Type */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#FAF3E8]/60">
                Order Type
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {['DINE_IN', 'TAKEAWAY', 'DELIVERY'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setOrderType(t)}
                    className={`rounded-xl border py-2 text-xs font-bold transition-all ${
                      orderType === t
                        ? 'border-[#F5A623] bg-[#F5A623] text-[#1A0F0A]'
                        : 'border-[#F5A623]/20 bg-[#24140D] text-[#FAF3E8]/80'
                    }`}
                  >
                    {t.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Promo Code */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F5A623]/70" />
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Promo: TEJAS10, BIRYANI50"
                  className="w-full rounded-xl border border-[#F5A623]/20 bg-[#24140D] py-2 pl-9 pr-3 text-xs text-[#FAF3E8] focus:border-[#F5A623] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyPromo}
                className="rounded-xl border border-[#F5A623]/40 bg-[#2D1910] px-3.5 py-2 text-xs font-bold text-[#F5A623] hover:bg-[#F5A623] hover:text-[#1A0F0A]"
              >
                Apply
              </button>
            </div>

            {/* Customer Details */}
            <div className="space-y-2.5">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer Name *"
                className="w-full rounded-xl border border-[#F5A623]/20 bg-[#24140D] px-3.5 py-2.5 text-sm text-[#FAF3E8] focus:border-[#F5A623] focus:outline-none"
              />
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Phone Number *"
                className="w-full rounded-xl border border-[#F5A623]/20 bg-[#24140D] px-3.5 py-2.5 text-sm text-[#FAF3E8] focus:border-[#F5A623] focus:outline-none"
              />
              {orderType === 'DELIVERY' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[#FAF3E8]/65">Delivery Location</span>
                    <button
                      type="button"
                      onClick={handleUseMyGps}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#F5A623]/40 bg-[#2D1910] px-2.5 py-1 text-[11px] font-bold text-[#F5A623] hover:bg-[#F5A623] hover:text-[#1A0F0A]"
                    >
                      <MapPin className="h-3 w-3" /> Use My Current GPS Location
                    </button>
                  </div>
                  {latitude != null && (
                    <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 text-[11px] text-emerald-300">
                      GPS Attached: {latitude.toFixed(5)}, {longitude.toFixed(5)}
                    </div>
                  )}
                  <textarea
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Vignana Nagar / Bengaluru Delivery Address *"
                    className="w-full rounded-xl border border-[#F5A623]/20 bg-[#24140D] px-3.5 py-2 text-sm text-[#FAF3E8] focus:border-[#F5A623] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={locationNotes}
                    onChange={(e) => setLocationNotes(e.target.value)}
                    placeholder="Landmark / Gate / Floor instructions"
                    className="w-full rounded-xl border border-[#F5A623]/20 bg-[#24140D] px-3.5 py-2 text-xs text-[#FAF3E8] focus:border-[#F5A623] focus:outline-none"
                  />
                </div>
              )}
              {orderType === 'DINE_IN' && (
                <input
                  type="text"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="Table Number (optional)"
                  className="w-full rounded-xl border border-[#F5A623]/20 bg-[#24140D] px-3.5 py-2.5 text-sm text-[#FAF3E8] focus:border-[#F5A623] focus:outline-none"
                />
              )}
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Cooking instructions (optional)"
                className="w-full rounded-xl border border-[#F5A623]/20 bg-[#24140D] px-3.5 py-2 text-xs text-[#FAF3E8] focus:border-[#F5A623] focus:outline-none"
              />
            </div>

            {/* Live Quote Breakdown */}
            <div className="rounded-2xl border border-[#F5A623]/20 bg-[#24140D] p-4 space-y-1.5 text-xs">
              {quoteLoading ? (
                <div className="flex items-center gap-2 text-[#F5A623]">
                  <Loader2 className="h-4 w-4 animate-spin" /> Calculating total...
                </div>
              ) : quote ? (
                <>
                  <div className="flex justify-between text-[#FAF3E8]/80">
                    <span>Subtotal</span>
                    <span>₹{Number(quote.subtotal).toFixed(2)}</span>
                  </div>
                  {Number(quote.discountAmount) > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount</span>
                      <span>-₹{Number(quote.discountAmount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#FAF3E8]/80">
                    <span>Packaging Fee</span>
                    <span>₹{Number(quote.packagingFee).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#FAF3E8]/80">
                    <span>Delivery Fee</span>
                    <span>₹{Number(quote.deliveryFee).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#FAF3E8]/80">
                    <span>GST {quote.containsOnlyTestItem ? '(0%)' : '(5%)'}</span>
                    <span>₹{Number(quote.gstAmount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#F5A623]/20 pt-2 text-base font-bold text-[#F5A623]">
                    <span>Grand Total</span>
                    <span>₹{Number(quote.grandTotal).toFixed(2)}</span>
                  </div>
                </>
              ) : null}
            </div>

            {/* UPI QR & Direct Deep Link */}
            <div className="rounded-2xl border border-[#F5A623]/25 bg-[#24140D] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-[#F5A623]">
                  <QrCode className="h-4 w-4" />
                  Scan & Pay via UPI
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(UPI_ID);
                    onNotify('success', `Copied UPI ID: ${UPI_ID}`);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#F5A623]/30 px-2 py-1 text-[11px] text-[#F5A623] hover:bg-[#1A0F0A]"
                >
                  <Copy className="h-3 w-3" /> {UPI_ID}
                </button>
              </div>

              <div className="flex flex-col items-center gap-2 rounded-xl bg-[#1A0F0A] p-3">
                <img
                  src="/images/upi-scanner.jpeg"
                  alt="UPI QR Scanner for 9019722495@ybl"
                  className="h-44 w-44 rounded-xl object-contain bg-white p-1.5"
                />
                <div className="text-[11px] text-[#FAF3E8]/70">
                  UPI ID: <span className="font-mono font-bold text-[#F5A623]">{UPI_ID}</span>
                </div>
                <a
                  href={`upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${quote ? Number(quote.grandTotal).toFixed(2) : '1.00'}&cu=INR`}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#F5A623]/40 bg-[#2D1910] py-2 text-xs font-bold text-[#F5A623] hover:bg-[#F5A623] hover:text-[#1A0F0A] transition-all"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open UPI App (₹{quote ? Number(quote.grandTotal).toFixed(2) : '1.00'})
                </a>
              </div>
            </div>

            {/* Payment Actions */}
            <div className="space-y-2.5 pb-4">
              <button
                type="button"
                disabled={submitting}
                onClick={handleRazorpayCheckout}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5A623] py-3 text-sm font-bold text-[#1A0F0A] shadow-lg shadow-[#F5A623]/20 hover:bg-[#f7b547] disabled:opacity-50"
              >
                <CreditCard className="h-4 w-4" />
                {submitting ? 'Processing...' : `Pay ₹${quote ? Number(quote.grandTotal).toFixed(2) : ''} via Razorpay`}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleSimulatePayment}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F5A623]/40 bg-[#D9381E] py-2.5 text-xs font-bold text-white hover:bg-[#e5462b] disabled:opacity-50"
              >
                <Zap className="h-4 w-4 text-[#F5A623]" />
                Confirm UPI / Place Paid Order
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
