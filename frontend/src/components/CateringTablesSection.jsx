import React, { useState } from 'react';
import { Users, CalendarDays, UtensilsCrossed, CheckCircle2 } from 'lucide-react';
import { kitchenOwnerApi } from '../api/kitchenOwnerApi';

export default function CateringTablesSection({ onNotify }) {
  // Catering state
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

  // Table reservation state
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
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Catering Estimator & Booking */}
      <div className="rounded-3xl border border-[#F5A623]/25 bg-[#24140D] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#F5A623]/15 p-2.5 text-[#F5A623]">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#FAF3E8]">
              Bulk Catering & Party Buckets
            </h2>
            <p className="text-xs text-[#FAF3E8]/65">
              Instant quotes for 15, 30, 50, or 100+ guests in Bengaluru
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#FAF3E8]/70">Guest Count</label>
            <div className="mt-1.5 flex gap-1.5">
              {[15, 30, 50, 100].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGuestCount(g)}
                  className={`flex-1 rounded-xl border py-2 text-xs font-bold ${
                    Number(guestCount) === g
                      ? 'border-[#F5A623] bg-[#F5A623] text-[#1A0F0A]'
                      : 'border-[#F5A623]/20 bg-[#1A0F0A] text-[#FAF3E8]'
                  }`}
                >
                  {g}+
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-[#FAF3E8]/70">Package Tier</label>
            <select
              value={packageType}
              onChange={(e) => setPackageType(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3 py-2 text-sm text-[#FAF3E8]"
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
          className="w-full rounded-xl border border-[#F5A623]/40 bg-[#2D1910] py-2.5 text-sm font-bold text-[#F5A623] hover:bg-[#F5A623] hover:text-[#1A0F0A] transition-all"
        >
          Calculate Instant Catering Quote
        </button>

        {estimate && (
          <div className="rounded-2xl border border-[#F5A623]/25 bg-[#1A0F0A] p-4 text-xs space-y-1">
            <div className="flex justify-between">
              <span>Rate ({estimate.guestCount} guests × ₹{estimate.perGuestRate})</span>
              <span>₹{Number(estimate.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-emerald-400">
              <span>Bulk Discount</span>
              <span>-₹{Number(estimate.bulkDiscount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>GST (5%)</span>
              <span>₹{Number(estimate.gstAmount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#F5A623] pt-1 border-t border-white/10">
              <span>Estimated Total</span>
              <span>₹{Number(estimate.estimatedTotal).toFixed(2)}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleCateringSubmit} className="space-y-3 pt-2 border-t border-[#F5A623]/15">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Your Name *"
              value={cateringForm.customerName}
              onChange={(e) => setCateringForm({ ...cateringForm, customerName: e.target.value })}
              className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3 py-2 text-sm text-[#FAF3E8]"
            />
            <input
              required
              placeholder="Phone Number *"
              value={cateringForm.customerPhone}
              onChange={(e) => setCateringForm({ ...cateringForm, customerPhone: e.target.value })}
              className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3 py-2 text-sm text-[#FAF3E8]"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              type="date"
              value={cateringForm.eventDate}
              onChange={(e) => setCateringForm({ ...cateringForm, eventDate: e.target.value })}
              className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3 py-2 text-sm text-[#FAF3E8]"
            />
            <input
              type="time"
              value={cateringForm.eventTime}
              onChange={(e) => setCateringForm({ ...cateringForm, eventTime: e.target.value })}
              className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3 py-2 text-sm text-[#FAF3E8]"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#F5A623] py-3 text-sm font-bold text-[#1A0F0A] hover:bg-[#f7b547]"
          >
            Submit Catering Booking
          </button>
        </form>

        {cateringResult && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Booking {cateringResult.bookingCode} received! Status: {cateringResult.status}
          </div>
        )}
      </div>

      {/* Table Reservation */}
      <div className="rounded-3xl border border-[#F5A623]/25 bg-[#24140D] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#D9381E]/20 p-2.5 text-[#F5A623]">
            <UtensilsCrossed className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#FAF3E8]">
              Vignana Nagar Table Reservation
            </h2>
            <p className="text-xs text-[#FAF3E8]/65">
              Reserve your family or indoor table at No. 35, 8th Cross
            </p>
          </div>
        </div>

        <form onSubmit={handleTableSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Guest Name *"
              value={tableForm.customerName}
              onChange={(e) => setTableForm({ ...tableForm, customerName: e.target.value })}
              className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3.5 py-2.5 text-sm text-[#FAF3E8]"
            />
            <input
              required
              placeholder="Phone Number *"
              value={tableForm.customerPhone}
              onChange={(e) => setTableForm({ ...tableForm, customerPhone: e.target.value })}
              className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3.5 py-2.5 text-sm text-[#FAF3E8]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              type="date"
              value={tableForm.reservationDate}
              onChange={(e) => setTableForm({ ...tableForm, reservationDate: e.target.value })}
              className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3 py-2.5 text-sm text-[#FAF3E8]"
            />
            <input
              required
              type="time"
              value={tableForm.reservationTime}
              onChange={(e) => setTableForm({ ...tableForm, reservationTime: e.target.value })}
              className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3 py-2.5 text-sm text-[#FAF3E8]"
            />
            <input
              required
              type="number"
              min={1}
              max={25}
              value={tableForm.partySize}
              onChange={(e) => setTableForm({ ...tableForm, partySize: e.target.value })}
              placeholder="Guests"
              className="rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3 py-2.5 text-sm text-[#FAF3E8]"
            />
          </div>

          <select
            value={tableForm.seatingPreference}
            onChange={(e) => setTableForm({ ...tableForm, seatingPreference: e.target.value })}
            className="w-full rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3.5 py-2.5 text-sm text-[#FAF3E8]"
          >
            <option value="FAMILY_SECTION">Family Dining Section</option>
            <option value="INDOOR">Main Indoor Hall</option>
            <option value="ANY">Any Available Table</option>
          </select>

          <textarea
            rows={2}
            placeholder="Special requests (e.g. high chair, birthday table)"
            value={tableForm.specialRequest}
            onChange={(e) => setTableForm({ ...tableForm, specialRequest: e.target.value })}
            className="w-full rounded-xl border border-[#F5A623]/20 bg-[#1A0F0A] px-3.5 py-2 text-sm text-[#FAF3E8]"
          />

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9381E] py-3 text-sm font-bold text-white hover:bg-[#e5462b]"
          >
            <CalendarDays className="h-4 w-4" />
            Confirm Table Reservation
          </button>
        </form>

        {tableResult && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Table Confirmed! Code: <span className="font-bold">{tableResult.reservationCode}</span> for{' '}
            {tableResult.partySize} guests on {tableResult.reservationDate} at {tableResult.reservationTime}.
          </div>
        )}
      </div>
    </div>
  );
}
