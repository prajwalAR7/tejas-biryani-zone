import React, { useState } from 'react';
import { Users, CalendarDays, UtensilsCrossed, CheckCircle2, MapPin, Phone } from 'lucide-react';
import { kitchenOwnerApi } from '../api/kitchenOwnerApi';

function SectionBanner({ eyebrow, title, accent, subtitle }) {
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

const inputCls =
  'w-full rounded-xl border border-gray-200 bg-[#FAFAFA] px-4 py-2.5 text-sm text-[#141414] placeholder-gray-400 focus:border-[#D61C1C] focus:bg-white focus:outline-none transition-colors';

function CateringPanel({ onNotify }) {
  const [guestCount, setGuestCount] = useState(30);
  const [packageType, setPackageType] = useState('PARTY_BUCKET');
  const [estimate, setEstimate] = useState(null);
  const [cateringForm, setCateringForm] = useState({
    customerName: '',
    customerPhone: '',
    eventDate: '',
    eventTime: '19:30',
    notes: '',
  });
  const [cateringResult, setCateringResult] = useState(null);

  const handleEstimate = async () => {
    try {
      const res = await kitchenOwnerApi.estimateCatering({
        guestCount: Number(guestCount),
        packageType,
        selectedDishes: ['Tejas Special Chicken Dum Biryani', 'Bengaluru Crispy Chicken Kabab'],
      });
      setEstimate(res);
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleCateringSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await kitchenOwnerApi.createCatering({
        ...cateringForm,
        guestCount: Number(guestCount),
        packageType,
        selectedDishes: ['Tejas Special Chicken Dum Biryani', 'Bengaluru Crispy Chicken Kabab'],
      });
      setCateringResult(res);
      onNotify('success', `Catering inquiry ${res.bookingCode} submitted!`);
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-9 shadow-[0_18px_45px_rgba(0,0,0,0.06)] space-y-6">
        <div className="flex items-center gap-3.5 border-b border-gray-100 pb-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#D61C1C]/10 text-[#D61C1C]">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-dish text-2xl font-bold text-[#141414]">
              Bulk Catering & Party Buckets
            </h2>
            <p className="text-xs text-[#6B7280]">
              Instant quotes for 15, 30, 50, or 100+ guests across Bengaluru
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#444]">Guest Count</label>
            <div className="mt-1.5 flex gap-2">
              {[15, 30, 50, 100].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGuestCount(g)}
                  className={`flex-1 rounded-full border py-2 text-xs font-bold transition-all cursor-pointer ${
                    Number(guestCount) === g
                      ? 'border-[#D61C1C] bg-[#D61C1C] text-white shadow-sm'
                      : 'border-gray-200 bg-white text-[#444] hover:border-[#D61C1C]'
                  }`}
                >
                  {g}+
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#444]">Package Tier</label>
            <select
              value={packageType}
              onChange={(e) => setPackageType(e.target.value)}
              className={`mt-1.5 ${inputCls}`}
            >
              <option value="PARTY_BUCKET">Party Bucket (₹240/guest)</option>
              <option value="EXECUTIVE_COMBO">Executive Combo (₹290/guest)</option>
              <option value="GRAND_FEAST">Grand Feast (₹360/guest)</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleEstimate}
          className="w-full rounded-full border-2 border-[#141414] bg-white py-2.5 text-sm font-bold text-[#141414] hover:bg-[#141414] hover:text-white transition-all cursor-pointer"
        >
          Calculate Instant Catering Quote
        </button>

        {estimate && (
          <div className="rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] p-5 text-xs space-y-2 text-[#444]">
            <div className="flex justify-between">
              <span>
                Rate ({estimate.guestCount} guests × ₹{estimate.perGuestRate})
              </span>
              <span className="font-semibold">₹{Number(estimate.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Bulk Discount</span>
              <span>-₹{Number(estimate.bulkDiscount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>GST (5%)</span>
              <span className="font-semibold">₹{Number(estimate.gstAmount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-[#D61C1C] pt-2 border-t border-[#E5D7C6]">
              <span>Estimated Total</span>
              <span>₹{Number(estimate.estimatedTotal).toFixed(2)}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleCateringSubmit} className="space-y-4 pt-4 border-t border-gray-100">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <input
              required
              placeholder="Your Name *"
              value={cateringForm.customerName}
              onChange={(e) => setCateringForm({ ...cateringForm, customerName: e.target.value })}
              className={inputCls}
            />
            <input
              required
              placeholder="Phone Number *"
              value={cateringForm.customerPhone}
              onChange={(e) => setCateringForm({ ...cateringForm, customerPhone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <input
              required
              type="date"
              value={cateringForm.eventDate}
              onChange={(e) => setCateringForm({ ...cateringForm, eventDate: e.target.value })}
              className={inputCls}
            />
            <input
              type="time"
              value={cateringForm.eventTime}
              onChange={(e) => setCateringForm({ ...cateringForm, eventTime: e.target.value })}
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-[#D61C1C] py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(214,28,28,0.28)] hover:bg-[#B51616] transition-all active:scale-[0.99] cursor-pointer"
          >
            Submit Catering Booking
          </button>
        </form>

        {cateringResult && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Booking <span className="font-extrabold">{cateringResult.bookingCode}</span> received! Status:{' '}
              {cateringResult.status}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function TableReservationPanel({ onNotify }) {
  const [tableForm, setTableForm] = useState({
    customerName: '',
    customerPhone: '',
    reservationDate: '',
    reservationTime: '20:00',
    partySize: 4,
    seatingPreference: 'FAMILY_SECTION',
    specialRequest: '',
  });
  const [tableResult, setTableResult] = useState(null);

  const handleTableSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await kitchenOwnerApi.createTableReservation({
        ...tableForm,
        partySize: Number(tableForm.partySize),
      });
      setTableResult(res);
      onNotify('success', `Table reserved! Code: ${res.reservationCode}`);
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-9 shadow-[0_18px_45px_rgba(0,0,0,0.06)] space-y-6">
        <div className="flex items-center gap-3.5 border-b border-gray-100 pb-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#D61C1C]/10 text-[#D61C1C]">
            <UtensilsCrossed className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-dish text-2xl font-bold text-[#141414]">
              Vignana Nagar Table Reservation
            </h2>
            <p className="text-xs text-[#6B7280]">
              Reserve your family or indoor dining table at No. 35, 8th Cross
            </p>
          </div>
        </div>

        <form onSubmit={handleTableSubmit} className="space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <input
              required
              placeholder="Guest Name *"
              value={tableForm.customerName}
              onChange={(e) => setTableForm({ ...tableForm, customerName: e.target.value })}
              className={inputCls}
            />
            <input
              required
              placeholder="Phone Number *"
              value={tableForm.customerPhone}
              onChange={(e) => setTableForm({ ...tableForm, customerPhone: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <input
              required
              type="date"
              value={tableForm.reservationDate}
              onChange={(e) => setTableForm({ ...tableForm, reservationDate: e.target.value })}
              className={inputCls}
            />
            <input
              required
              type="time"
              value={tableForm.reservationTime}
              onChange={(e) => setTableForm({ ...tableForm, reservationTime: e.target.value })}
              className={inputCls}
            />
            <input
              required
              type="number"
              min={1}
              max={25}
              value={tableForm.partySize}
              onChange={(e) => setTableForm({ ...tableForm, partySize: e.target.value })}
              placeholder="Guests"
              className={inputCls}
            />
          </div>

          <select
            value={tableForm.seatingPreference}
            onChange={(e) => setTableForm({ ...tableForm, seatingPreference: e.target.value })}
            className={inputCls}
          >
            <option value="FAMILY_SECTION">Family Dining Section</option>
            <option value="INDOOR">Main Indoor Hall</option>
            <option value="ANY">Any Available Table</option>
          </select>

          <textarea
            rows={3}
            placeholder="Special requests (e.g. high chair, birthday table)"
            value={tableForm.specialRequest}
            onChange={(e) => setTableForm({ ...tableForm, specialRequest: e.target.value })}
            className={inputCls}
          />

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D61C1C] py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(214,28,28,0.28)] hover:bg-[#B51616] transition-all active:scale-[0.99] cursor-pointer"
          >
            <CalendarDays className="h-4 w-4" />
            Confirm Table Reservation
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EFE5D8] bg-[#FAF6F1] px-4 py-3 text-xs text-[#555]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#D61C1C]" />
            No. 35, 8th Cross, Vignana Nagar, Bengaluru
          </span>
          <a
            href="tel:+919845012345"
            className="inline-flex items-center gap-1.5 font-semibold text-[#D61C1C] hover:underline"
          >
            <Phone className="h-3.5 w-3.5" />
            +91-98450-12345
          </a>
        </div>

        {tableResult && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Table Confirmed! Code:{' '}
              <span className="font-extrabold">{tableResult.reservationCode}</span> for{' '}
              {tableResult.partySize} guests on {tableResult.reservationDate} at{' '}
              {tableResult.reservationTime}.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CateringTablesSection({ mode = 'both', onNotify }) {
  if (mode === 'catering') {
    return (
      <div className="w-full bg-white">
        <SectionBanner
          eyebrow="Events & Celebrations"
          title="Party"
          accent="Catering"
          subtitle="Authentic slow-cooked biryani buckets, kababs, and feast packages for weddings, birthdays, and office events."
        />
        <CateringPanel onNotify={onNotify} />
      </div>
    );
  }

  if (mode === 'tables') {
    return (
      <div className="w-full bg-white">
        <SectionBanner
          eyebrow="Dine-In Experience"
          title="Reserve a"
          accent="Table"
          subtitle="Book your family or indoor dining table ahead of time and skip the wait at our Vignana Nagar branch."
        />
        <TableReservationPanel onNotify={onNotify} />
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <CateringPanel onNotify={onNotify} />
      <TableReservationPanel onNotify={onNotify} />
    </div>
  );
}
