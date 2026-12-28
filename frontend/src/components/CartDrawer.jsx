import React, { useState, useEffect } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  Tag,
  CreditCard,
  Zap,
  CheckCircle2,
  Receipt,
  Loader2,
  QrCode,
  ExternalLink,
  Copy,
  MapPin,
  ShoppingBag,
} from 'lucide-react';
import { cartOrderApi } from '../api/cartOrderApi';
import { paymentLedgerApi } from '../api/paymentLedgerApi';

const UPI_ID = '9019722495@ybl';
const MERCHANT_NAME = 'Tejas Biryani Zone';

const inputCls =
  'w-full rounded-xl border border-gray-200 bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#141414] placeholder-gray-400 focus:border-[#D61C1C] focus:bg-white focus:outline-none transition-colors';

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
      } catch (err) {
        if (!cancelled) {
          setQuote(null);
          onNotify('error', err.message || 'Unable to fetch quote from backend');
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
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setLatitude(lat);
        setLongitude(lng);
        setDeliveryPinLabel('Live GPS Location');

        let resolvedAddress = `Live GPS (${lat}, ${lng}), Bengaluru`;
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          if (resp.ok) {
            const data = await resp.json();
            if (data?.display_name) {
              resolvedAddress = data.display_name;
            }
          }
        } catch {
          // Keep coordinate fallback if reverse-geocode is unreachable
        }
        setDeliveryAddress(resolvedAddress);
        onNotify('success', 'Live GPS location captured and updated delivery address!');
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

  const handlePlacePendingOrder = async () => {
    setSubmitting(true);
    try {
      const order = await createPendingOrder();
      await paymentLedgerApi.simulateSuccess(order.id, 'DIRECT_UPI');
      const rec = await cartOrderApi.getReceipt(order.id);
      setReceipt(rec);
      onClearCart();
      onNotify('success', `Order ${order.orderCode} placed! Payment Pending Verification.`);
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
        await paymentLedgerApi.verifyRazorpay({
          orderId: order.id,
          razorpayOrderId: rzpData.razorpayOrderId,
          razorpayPaymentId: 'pay_pending_' + Date.now(),
          razorpaySignature: 'pending_verification',
          paymentMode: 'DIRECT_UPI',
        });
        const rec = await cartOrderApi.getReceipt(order.id);
        setReceipt(rec);
        onClearCart();
        onNotify('success', `Order ${order.orderCode} placed! Awaiting Admin/Owner payment verification.`);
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
        theme: { color: '#D61C1C' },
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
            if (verifyRes.paymentVerified) {
              onNotify('success', `Payment Verified! Order ${verifyRes.orderCode} confirmed.`);
            } else {
              onNotify('success', `Order ${verifyRes.orderCode} placed! Pending verification.`);
            }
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
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      onClick={() => {
        setReceipt(null);
        onClose();
      }}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white text-[#141414] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 paper-surface px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D61C1C]/10 text-[#D61C1C]">
              {receipt ? <Receipt className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
            </span>
            <h3 className="font-dish text-xl font-bold text-[#141414]">
              {receipt ? 'Digital Receipt' : 'Your Biryani Cart'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              onClose();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-gray-200 text-[#555] hover:bg-[#D61C1C] hover:border-[#D61C1C] hover:text-white transition-colors cursor-pointer"
            aria-label="Close cart"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Receipt View */}
        {receipt ? (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <div
              className={`rounded-2xl border p-5 text-center ${
                receipt.paymentVerified
                  ? 'border-emerald-200 bg-emerald-50'
                  : 'border-amber-200 bg-amber-50'
              }`}
            >
              <CheckCircle2
                className={`mx-auto h-10 w-10 ${
                  receipt.paymentVerified ? 'text-emerald-600' : 'text-amber-600'
                }`}
              />
              <div className="mt-2 font-dish text-lg font-bold text-[#141414]">
                {receipt.paymentVerified
                  ? 'Paid & Verified!'
                  : 'Order Placed — Payment Pending Verification'}
              </div>
              <div className="mt-1 inline-block rounded-full bg-white px-3 py-0.5 font-mono text-xs font-bold text-[#D61C1C] border border-gray-200">
                {receipt.orderCode}
              </div>
              <div className="mt-2 text-xs text-[#6B7280]">
                {receipt.paymentVerified
                  ? `Logged to Month Ledger: ${receipt.monthKey}`
                  : 'Owner/Admin has been notified and will verify your payment shortly.'}
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] p-4 space-y-2.5 text-sm">
              <div className="flex items-center gap-2 font-bold text-[#141414]">
                <Receipt className="h-4 w-4 text-[#D61C1C]" />
                {receipt.restaurant}
              </div>
              <div className="text-xs text-[#6B7280]">{receipt.address}</div>
              <div className="border-t border-[#E5D7C6] pt-2.5 space-y-1.5">
                {(receipt.items || []).map((it, idx) => (
                  <div key={idx} className="flex justify-between text-xs text-[#333]">
                    <span>
                      {it.quantity}x {it.itemName} ({it.variantName})
                    </span>
                    <span className="font-semibold">₹{Number(it.lineTotal).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-[#E5D7C6] pt-2.5 space-y-1 text-xs text-[#555]">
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
                <div className="flex justify-between text-base font-extrabold text-[#D61C1C] pt-2 border-t border-[#E5D7C6]">
                  <span>Total ({receipt.paymentMode})</span>
                  <span>₹{Number(receipt.grandTotal).toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2.5">
              {onTrackOrder && (
                <button
                  type="button"
                  onClick={() => {
                    const code = receipt.orderCode;
                    setReceipt(null);
                    onClose();
                    onTrackOrder(code);
                  }}
                  className="flex-1 rounded-full border-2 border-[#141414] bg-white py-3 text-sm font-bold text-[#141414] hover:bg-[#141414] hover:text-white transition-colors cursor-pointer"
                >
                  Track Live
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  onClose();
                }}
                className="flex-1 rounded-full bg-[#D61C1C] py-3 text-sm font-bold text-white hover:bg-[#B51616] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF6F1] text-[#D61C1C] mb-4">
              <ShoppingBag className="h-7 w-7" />
            </span>
            <p className="font-dish text-xl font-bold text-[#141414]">Your cart is empty</p>
            <p className="mt-1.5 text-xs text-[#6B7280] max-w-[220px]">
              Add Biryanis, Starters, or try the ₹1 Test Chocolate from our menu!
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Cart Items */}
            <div className="space-y-3">
              {cartItems.map((item, idx) => (
                <div
                  key={`${item.menuItemId}-${item.variantName}-${item.spicePreference}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-[#FAFAFA] p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-[#141414]">{item.itemName}</div>
                    <div className="text-[11px] text-[#6B7280] mt-0.5">
                      {item.variantName} · {item.spicePreference} ·{' '}
                      <span className="font-bold text-[#D61C1C]">
                        ₹{Number(item.unitPrice).toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(idx, item.quantity - 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-[#141414] hover:border-[#D61C1C] hover:text-[#D61C1C] cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center text-xs font-extrabold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(idx, item.quantity + 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-[#141414] hover:border-[#D61C1C] hover:text-[#D61C1C] cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(idx)}
                      className="ml-1.5 text-gray-400 hover:text-[#D61C1C] cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Type */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Order Type
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {['DINE_IN', 'TAKEAWAY', 'DELIVERY'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setOrderType(t)}
                    className={`rounded-full border py-2 text-[11px] font-bold transition-all cursor-pointer ${
                      orderType === t
                        ? 'border-[#D61C1C] bg-[#D61C1C] text-white shadow-sm'
                        : 'border-gray-200 bg-white text-[#444] hover:border-[#D61C1C]'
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
                <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Promo: TEJAS10, BIRYANI50"
                  className="w-full rounded-full border border-gray-200 bg-[#FAFAFA] py-2 pl-9 pr-3 text-xs text-[#141414] placeholder-gray-400 focus:border-[#D61C1C] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyPromo}
                className="rounded-full bg-[#141414] px-5 py-2 text-xs font-bold text-white hover:bg-[#D61C1C] transition-colors cursor-pointer"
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
                className={inputCls}
              />
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Phone Number *"
                className={inputCls}
              />
              {orderType === 'DELIVERY' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#6B7280]">Delivery Location</span>
                    <button
                      type="button"
                      onClick={handleUseMyGps}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D61C1C]/30 bg-red-50 px-3 py-1 text-[11px] font-bold text-[#D61C1C] hover:bg-[#D61C1C] hover:text-white transition-colors cursor-pointer"
                    >
                      <MapPin className="h-3 w-3" /> Use Live GPS
                    </button>
                  </div>
                  {latitude != null && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-medium text-emerald-800">
                      GPS Attached: {latitude.toFixed(5)}, {longitude.toFixed(5)}
                    </div>
                  )}
                  <textarea
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Vignana Nagar / Bengaluru Delivery Address *"
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={locationNotes}
                    onChange={(e) => setLocationNotes(e.target.value)}
                    placeholder="Landmark / Gate / Floor instructions"
                    className={inputCls}
                  />
                </div>
              )}
              {orderType === 'DINE_IN' && (
                <input
                  type="text"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="Table Number (optional)"
                  className={inputCls}
                />
              )}
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Cooking instructions (optional)"
                className={inputCls}
              />
            </div>

            {/* Live Quote Breakdown */}
            <div className="rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] p-4 space-y-1.5 text-xs">
              {quoteLoading ? (
                <div className="flex items-center gap-2 text-[#D61C1C] font-semibold">
                  <Loader2 className="h-4 w-4 animate-spin" /> Calculating total...
                </div>
              ) : quote ? (
                <>
                  <div className="flex justify-between text-[#555]">
                    <span>Subtotal</span>
                    <span className="font-semibold">₹{Number(quote.subtotal).toFixed(2)}</span>
                  </div>
                  {Number(quote.discountAmount) > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Discount</span>
                      <span>-₹{Number(quote.discountAmount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#555]">
                    <span>Packaging Fee</span>
                    <span className="font-semibold">₹{Number(quote.packagingFee).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#555]">
                    <span>Delivery Fee</span>
                    <span className="font-semibold">₹{Number(quote.deliveryFee).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#555]">
                    <span>GST {quote.containsOnlyTestItem ? '(0%)' : '(5%)'}</span>
                    <span className="font-semibold">₹{Number(quote.gstAmount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#E5D7C6] pt-2 text-base font-extrabold text-[#D61C1C]">
                    <span>Grand Total</span>
                    <span>₹{Number(quote.grandTotal).toFixed(2)}</span>
                  </div>
                </>
              ) : null}
            </div>

            {/* UPI QR & Direct Deep Link */}
            <div className="rounded-2xl border border-gray-100 bg-[#FAFAFA] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#141414]">
                  <QrCode className="h-4 w-4 text-[#D61C1C]" />
                  Scan & Pay via UPI
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(UPI_ID);
                    onNotify('success', `Copied UPI ID: ${UPI_ID}`);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-[#333] hover:border-[#D61C1C] hover:text-[#D61C1C] cursor-pointer"
                >
                  <Copy className="h-3 w-3" /> {UPI_ID}
                </button>
              </div>

              <div className="flex flex-col items-center gap-2.5 rounded-xl bg-white border border-gray-100 p-3">
                <img
                  src="/images/upi-scanner.jpeg"
                  alt="UPI QR Scanner for 9019722495@ybl"
                  className="h-40 w-40 rounded-xl object-contain"
                />
                <div className="text-[11px] text-[#6B7280]">
                  UPI ID: <span className="font-mono font-bold text-[#141414]">{UPI_ID}</span>
                </div>
                <a
                  href={`upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${quote ? Number(quote.grandTotal).toFixed(2) : '1.00'}&cu=INR`}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-gray-200 bg-[#FAFAFA] py-2 text-xs font-bold text-[#141414] hover:border-[#141414] hover:bg-[#141414] hover:text-white transition-all"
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
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D61C1C] py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(214,28,28,0.28)] hover:bg-[#B51616] disabled:opacity-50 transition-all cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                {submitting
                  ? 'Processing...'
                  : `Pay ₹${quote ? Number(quote.grandTotal).toFixed(2) : ''} via Razorpay`}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handlePlacePendingOrder}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#141414] py-2.5 text-xs font-bold text-white hover:bg-[#2a2a2a] disabled:opacity-50 transition-all cursor-pointer"
              >
                <Zap className="h-4 w-4 text-[#F5A623]" />
                Place Order (Pay via UPI QR / Cash)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
