'use client';

import React, { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Compass,
  Car,
  CalendarCheck,
  MessageCircle,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { INQUIRY_CHANNEL, ALL_TOURS, TRANSFER_ROUTES } from '@/lib/constants';
import { formatPrice, getInquiryLink } from '@/lib/utils';

import type { Tour, TransferRoute } from '@/lib/types';
import { describeTourEstimate, describeTransferEstimate, isVehicleTier, VEHICLE_LABELS, type VehicleTier } from '@/lib/pricing';

import { todayInZanzibar, type BookingPayload } from '@/lib/booking';

const fieldIds: Record<string, string> = {
  tourSlug: 'select-tour',
  routeId: 'select-route-template',
  tourDate: 'tour-date',
  tourTime: 'tour-time',
  adults: 'adults-count',
  children: 'children-count',
  hotelLocation: 'hotel-location',
  pickupLocation: 'pickup-location',
  dropoffLocation: 'dropoff-location',
  transportDate: 'transport-date',
  transportTime: 'transport-time',
  passengers: 'transport-passengers',
  luggageCount: 'luggage-count',
  fullName: 'full-name',
  email: 'email-address',
  phone: 'phone-number',
  country: 'guest-country',
  specialRequests: 'special-requests'
};

type Delivery = 'idle' | 'sending' | 'sent' | 'unconfigured' | 'uncertain' | 'failed' | 'validation_error' | 'draft';

export default function BookingForm() {
  const searchParams = useSearchParams();
  const queryType = searchParams.get('type');
  const queryTour = searchParams.get('tour');
  const queryRoute = searchParams.get('route') || searchParams.get('transfer');

  const initialTour = ALL_TOURS.find(t => t.slug === queryTour || t.title === queryTour || t.title.split(' (')[0] === queryTour);
  const initialRoute = TRANSFER_ROUTES.find(r => r.id === queryRoute || r.slug === queryRoute || `${r.origin} to ${r.destination}` === queryRoute);
  if ((queryTour && !initialTour) || (queryRoute && !initialRoute)) {
    return <p>This booking link is unavailable. <Link href="/book" className="underline">Choose a tour or transfer</Link></p>;
  }
  const vehicleParam = searchParams.get('vehicle');
  const quotedVehicle = isVehicleTier(vehicleParam) ? vehicleParam : undefined;
  return (
    <BookingFields
      key={searchParams.toString()}
      tour={initialTour ?? ALL_TOURS[0]}
      route={initialRoute ?? TRANSFER_ROUTES[0]}
      transport={Boolean(queryRoute || queryType === 'transport' || queryType === 'transfer')}
      quotedVehicle={quotedVehicle}
    />
  );
}

function BookingFields({ tour, route, transport, quotedVehicle }: {
  tour: Tour;
  route: TransferRoute;
  transport: boolean;
  quotedVehicle?: VehicleTier;
}) {
  // Mode: 'tour' or 'transport'
  const [bookingType, setBookingType] = useState<'tour' | 'transport'>(
    transport ? 'transport' : 'tour'
  );

  // Tour form state
  const [selectedTourSlug, setSelectedTourSlug] = useState<string>(
    tour.slug
  );
  const [tourDate, setTourDate] = useState('');
  const [tourTime, setTourTime] = useState('08:30 AM (Standard)');
  const [adults, setAdults] = useState('2');
  const [children, setChildren] = useState('0');
  const [hotelLocation, setHotelLocation] = useState('');

  // Transport form state
  const [selectedRouteId, setSelectedRouteId] = useState<string>(
    route.id
  );
  const [pickupLocation, setPickupLocation] = useState(
    route.origin
  );
  const [dropoffLocation, setDropoffLocation] = useState(
    route.destination
  );
  const [transportDate, setTransportDate] = useState('');
  const [transportTime, setTransportTime] = useState('12:00 PM');
  const [passengers, setPassengers] = useState(quotedVehicle ? '' : '2');
  const [luggageCount, setLuggageCount] = useState('1-2 Bags');

  // Common contact state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  // Validation & Submission
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [delivery, setDelivery] = useState<Delivery>('idle');
  const attemptKey = useRef<string | null>(null);
  const sending = useRef(false);
  const website = useRef<HTMLInputElement>(null);

  function edited() {
    attemptKey.current = null;
    setDelivery('idle');
    setErrors({});
  }

  // Handle route change
  const handleRouteChange = (routeId: string) => {
    setSelectedRouteId(routeId);
    const r = TRANSFER_ROUTES.find((route) => route.id === routeId);
    if (r) {
      setPickupLocation(r.origin);
      setDropoffLocation(r.destination);
    }
  };

  // Find active tour & route objects
  const currentTour = useMemo(
    () => ALL_TOURS.find((t) => t.slug === selectedTourSlug) || ALL_TOURS[0],
    [selectedTourSlug]
  );

  const currentRoute = useMemo(
    () => TRANSFER_ROUTES.find((r) => r.id === selectedRouteId) || TRANSFER_ROUTES[0],
    [selectedRouteId]
  );

  const standardRoute = pickupLocation.trim() === currentRoute.origin && dropoffLocation.trim() === currentRoute.destination;
  const transfer = describeTransferEstimate(currentRoute, Number(passengers), standardRoute, quotedVehicle);
  const tourQuote = describeTourEstimate(currentTour.pricing, Number(adults), children === '' ? NaN : Number(children));
  const estimateLabel = bookingType === 'tour' ? tourQuote.breakdown ?? tourQuote.label : transfer.label;
  const vehicleLabel = transfer.vehicleLabel;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setDelivery('sending');
    attemptKey.current ??= crypto.randomUUID();
    const common = { idempotencyKey: attemptKey.current, fullName, email, phone, country, specialRequests, website: website.current?.value };
    const payload: BookingPayload = bookingType === 'tour'
      ? { ...common, type: 'tour', tourSlug: selectedTourSlug, date: tourDate, time: tourTime, adults: Number(adults), children: Number(children), hotelLocation }
      : { ...common, type: 'transport', routeId: selectedRouteId, date: transportDate, time: transportTime, passengers: Number(passengers), requestedVehicle: quotedVehicle, pickupLocation, dropoffLocation, luggageCount };
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (response.status === 200 && result.status === 'sent') {
        setDelivery('sent');
      } else if (response.status === 503 && result.status === 'unconfigured') {
        setDelivery('unconfigured');
      } else if (response.status === 400 && result.status === 'validation_error') {
        const issues: Record<string, string> = result.errors;
        setErrors(issues);
        setDelivery('validation_error');
        requestAnimationFrame(() => {
          const first = Object.keys(fieldIds).find(key => issues[key]);
          document.getElementById(first ? fieldIds[first] : 'booking-feedback')?.focus();
        });
      } else {
        setDelivery(response.status === 502 ? 'failed' : 'uncertain');
      }
    } catch {
      setDelivery('uncertain');
    } finally {
      sending.current = false;
    }
  }

  const bookingMessage = useMemo(() => {
    if (bookingType === 'tour') {
      return `Hello Ibrahim! I would like to request a tour:
• Estimate: ${estimateLabel}${currentTour.startingPrice !== undefined ? '\n• Published package minimum: From ' + formatPrice(currentTour.startingPrice) : ''}
• Tour: ${currentTour.title}
• Date: ${tourDate} (${tourTime})
• Guests: ${adults} ${adults === '1' ? 'adult' : 'adults'}, ${children} ${children === '1' ? 'child' : 'children'}
• Hotel / Pickup: ${hotelLocation}
• Guest Name: ${fullName}${country ? ` (${country})` : ''}
• Email: ${email}
• Contact number: ${phone}
• Special Notes: ${specialRequests || 'None'}

Please confirm availability and booking details!`;
    } else {
      return `Hello Ibrahim! I would like to request a transfer:
• Estimate: ${estimateLabel}${transfer.amount !== null ? ' per vehicle' : ''}
• Route: ${pickupLocation} → ${dropoffLocation}
• Date: ${transportDate} (${transportTime})
• Vehicle: ${vehicleLabel}
• Passengers: ${passengers} (${luggageCount})
• Guest Name: ${fullName}${country ? ` (${country})` : ''}
• Email: ${email}
• WhatsApp: ${phone}
• Special Notes: ${specialRequests || 'None'}

Please confirm driver dispatch and booking details!`;
    }
  }, [
    bookingType,
    estimateLabel,
    vehicleLabel,
    transfer.amount,
    email,
    currentTour,
    tourDate,
    tourTime,
    adults,
    children,
    hotelLocation,
    fullName,
    country,
    phone,
    specialRequests,
    pickupLocation,
    dropoffLocation,
    transportDate,
    transportTime,
    passengers,
    luggageCount,
  ]);

  return (
    <div className="space-y-8">
      {/* 5. Clear Notice Box */}
      <div className="p-4 sm:p-5 rounded-3xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3.5 text-xs sm:text-sm text-amber-950 shadow-xs">
        <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="block font-bold mb-0.5">
            Booking Request Only — Zero Online Payment
          </strong>
          <span className="text-amber-900 leading-relaxed">
            Ibrahim will confirm availability and the final price after reviewing your inquiry. Payment is due on arrival.
          </span>
        </div>
      </div>

      {['sent', 'unconfigured', 'draft'].includes(delivery) ? (
        <div className="rounded-3xl bg-white p-8 text-center shadow-lg" aria-live="polite">
          <h2 className="text-2xl font-bold">{delivery === 'sent' ? 'Inquiry sent. Ibrahim will confirm availability.' : 'Booking message prepared'}</h2>
          {delivery !== 'sent' && <p className="my-4">Review your details, then send the message via {INQUIRY_CHANNEL} so Ibrahim can confirm availability.</p>}
          <pre className="mx-auto max-w-xl whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-left font-sans text-sm">{bookingMessage}</pre>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-lg mx-auto">
            <a
              href={getInquiryLink(bookingMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#25D366] hover:bg-[#20ba59] active:bg-[#1caa50] text-white font-black text-sm shadow-xl shadow-emerald-500/25 hover:scale-105 active:scale-95 transition-all text-center"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>{INQUIRY_CHANNEL === 'email' ? 'Open email draft' : 'Open WhatsApp to send'}</span>
            </a>

            <button
              type="button"
              onClick={() => setDelivery('idle')}
              className="w-full sm:w-auto px-5 py-3 rounded-full text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200"
            >
              Edit request
            </button>
          </div>
        </div>
      ) : (
        /* Form Layout: Inputs (8 cols) + Live Summary Sidebar (4 cols) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Form Fields */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-md space-y-8">
            {/* 1. Toggle between Tour and Transport */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Select Service Type
              </label>
              <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-100 rounded-2xl">
                <button
                  type="button"
                  disabled={delivery === 'sending'} onClick={() => { if (bookingType !== 'tour') edited(); setBookingType('tour'); }}
                  className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 ${
                    bookingType === 'tour'
                      ? 'bg-white text-sky-700 shadow-md'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>Tour / Excursion</span>
                </button>

                <button
                  type="button"
                  disabled={delivery === 'sending'} onClick={() => { if (bookingType !== 'transport') edited(); setBookingType('transport'); }}
                  className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 ${
                    bookingType === 'transport'
                      ? 'bg-white text-sky-700 shadow-md'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Car className="w-4 h-4" />
                  <span>Airport & Transfer</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} onChange={edited}>
              <fieldset disabled={delivery === 'sending'} className="space-y-6">
                <input ref={website} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              {/* Tour Specific Fields */}
              {bookingType === 'tour' && (
                <div className="space-y-5 pt-2 border-t border-slate-100">
                  <div>
                    <label
                      htmlFor="select-tour"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                    >
                      Choose Tour Package *
                    </label>
                    <select
                      id="select-tour"
                      value={selectedTourSlug}
                      onChange={(e) => setSelectedTourSlug(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      {ALL_TOURS.map((t) => (
                        <option key={t.id} value={t.slug}>
                          {t.title} ({t.duration} • {t.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="tour-date"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                      >
                        Preferred Date *
                      </label>
                      <input
                        type="date"
                        min={todayInZanzibar()}
                        id="tour-date"
                        required
                        value={tourDate}
                        onChange={(e) => setTourDate(e.target.value)}
                        className={`w-full px-4 py-3 rounded-2xl bg-slate-50 border text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                          errors.tourDate ? 'border-red-400 bg-red-50/40' : 'border-slate-200'
                        }`}
                      />
                      {errors.tourDate && (
                        <span className="text-[11px] text-red-500 font-medium mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.tourDate}
                        </span>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="tour-time"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                      >
                        Preferred Departure Time
                      </label>
                      <select
                        id="tour-time"
                        value={tourTime}
                        onChange={(e) => setTourTime(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                      >
                        <option value="08:00 AM (Early Morning)">08:00 AM (Early Morning)</option>
                        <option value="08:30 AM (Standard)">08:30 AM (Standard)</option>
                        <option value="09:00 AM (Standard)">09:00 AM (Standard)</option>
                        <option value="01:30 PM (Afternoon)">01:30 PM (Afternoon)</option>
                        <option value="04:00 PM (Sunset Tours)">04:00 PM (Sunset Tours)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="adults-count"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                      >
                        Adults (12+ yrs)
                      </label>
                      <input type="number" min={1} step={1} required
                        id="adults-count"
                        value={adults}
                        onChange={(e) => setAdults(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" />
                    </div>

                    <div>
                      <label
                        htmlFor="children-count"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                      >
                        Children (0–11 yrs)
                      </label>
                      <input type="number" min={0} step={1} required
                        id="children-count"
                        value={children}
                        onChange={(e) => setChildren(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="hotel-location"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                    >
                      Hotel or Pickup Area in Zanzibar *
                    </label>
                    <input
                      type="text"
                      id="hotel-location"
                      required
                      value={hotelLocation}
                      onChange={(e) => setHotelLocation(e.target.value)}
                      placeholder="e.g. Zuri Zanzibar Kendwa, Park Hyatt Stone Town, or Paje Beach Resort"
                      className={`w-full px-4 py-3 rounded-2xl bg-slate-50 border text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                        errors.hotelLocation ? 'border-red-400 bg-red-50/40' : 'border-slate-200'
                      }`}
                    />
                    {errors.hotelLocation && (
                      <span className="text-[11px] text-red-500 font-medium mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.hotelLocation}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Transport Specific Fields */}
              {bookingType === 'transport' && (
                <div className="space-y-5 pt-2 border-t border-slate-100">
                  <div>
                    <label
                      htmlFor="select-route-template"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                    >
                      Standard Route Preset
                    </label>
                    <select
                      id="select-route-template"
                      value={selectedRouteId}
                      onChange={(e) => handleRouteChange(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      {TRANSFER_ROUTES.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.origin} → {r.destination} (Est. {r.durationEstimate})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="pickup-location"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                      >
                        Pickup Location / Airport Terminal *
                      </label>
                      <input
                        type="text"
                        id="pickup-location"
                        required
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        placeholder="e.g. Zanzibar Airport (ZNZ) or Hotel Name"
                        className={`w-full px-4 py-3 rounded-2xl bg-slate-50 border text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                          errors.pickupLocation ? 'border-red-400 bg-red-50/40' : 'border-slate-200'
                        }`}
                      />
                      {errors.pickupLocation && (
                        <span className="text-[11px] text-red-500 font-medium mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.pickupLocation}
                        </span>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="dropoff-location"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                      >
                        Drop-off Location / Resort *
                      </label>
                      <input
                        type="text"
                        id="dropoff-location"
                        required
                        value={dropoffLocation}
                        onChange={(e) => setDropoffLocation(e.target.value)}
                        placeholder="e.g. Nungwi Resort or Stone Town Ferry"
                        className={`w-full px-4 py-3 rounded-2xl bg-slate-50 border text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                          errors.dropoffLocation ? 'border-red-400 bg-red-50/40' : 'border-slate-200'
                        }`}
                      />
                      {errors.dropoffLocation && (
                        <span className="text-[11px] text-red-500 font-medium mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.dropoffLocation}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="transport-date"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                      >
                        Transfer Date *
                      </label>
                      <input
                        type="date"
                        min={todayInZanzibar()}
                        id="transport-date"
                        required
                        value={transportDate}
                        onChange={(e) => setTransportDate(e.target.value)}
                        className={`w-full px-4 py-3 rounded-2xl bg-slate-50 border text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                          errors.transportDate ? 'border-red-400 bg-red-50/40' : 'border-slate-200'
                        }`}
                      />
                      {errors.transportDate && (
                        <span className="text-[11px] text-red-500 font-medium mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.transportDate}
                        </span>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="transport-time"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                      >
                        Pickup Time / Flight #
                      </label>
                      <input
                        type="text"
                        id="transport-time"
                        value={transportTime}
                        onChange={(e) => setTransportTime(e.target.value)}
                        placeholder="e.g. 14:30 or Flight QR1487"
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="transport-passengers"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                      >
                        Passengers
                      </label>
                      <input type="number" min={1} step={1} required
                        id="transport-passengers"
                        value={passengers}
                        onChange={(e) => setPassengers(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" />
                    </div>

                    <div>
                      <label
                        htmlFor="luggage-count"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                      >
                        Luggage Count
                      </label>
                      <select
                        id="luggage-count"
                        value={luggageCount}
                        onChange={(e) => setLuggageCount(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                      >
                        <option value="1-2 Bags">1–2 Suitcases</option>
                        <option value="3-4 Bags">3–4 Suitcases</option>
                        <option value="5-8 Bags">5–8 Suitcases</option>
                        <option value="9+ Bags">9+ Large Luggage</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Common Guest Contact Information */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold text-sky-600 uppercase tracking-wider">
                  Your Contact Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="full-name"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="full-name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Sarah Jenkins"
                      className={`w-full px-4 py-3 rounded-2xl bg-slate-50 border text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                        errors.fullName ? 'border-red-400 bg-red-50/40' : 'border-slate-200'
                      }`}
                    />
                    {errors.fullName && (
                      <span className="text-[11px] text-red-500 font-medium mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.fullName}
                      </span>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="guest-country"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                    >
                      Country of Residence
                    </label>
                    <input
                      type="text"
                      id="guest-country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="e.g. United Kingdom, Italy, Germany, USA"
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="email-address"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email-address"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. sarah@example.com"
                      className={`w-full px-4 py-3 rounded-2xl bg-slate-50 border text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                        errors.email ? 'border-red-400 bg-red-50/40' : 'border-slate-200'
                      }`}
                    />
                    {errors.email && (
                      <span className="text-[11px] text-red-500 font-medium mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.email}
                      </span>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="phone-number"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                    >
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      id="phone-number"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +44 7123 456789"
                      className={`w-full px-4 py-3 rounded-2xl bg-slate-50 border text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                        errors.phone ? 'border-red-400 bg-red-50/40' : 'border-slate-200'
                      }`}
                    />
                    {errors.phone && (
                      <span className="text-[11px] text-red-500 font-medium mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.phone}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="special-requests"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                  >
                    Special Requests / Dietary Needs
                  </label>
                  <textarea
                    id="special-requests" maxLength={1000}
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g. Vegetarian seafood barbecue, infant car seat requested, traveling with elderly..."
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div id="booking-feedback" tabIndex={-1} aria-live="polite">
                {delivery === 'sending' && 'Sending inquiry…'}
                {delivery === 'validation_error' && Object.values(errors).join('. ')}
                {delivery === 'uncertain' && "We couldn't verify whether your inquiry was sent."}
                {delivery === 'failed' && 'Email delivery failed. Retry or send your draft directly.'}
              </div>
              {(delivery === 'failed' || delivery === 'uncertain') && (
                <button type="button" onClick={() => setDelivery('draft')} className="underline">Open manual draft</button>
              )}
              <div className="pt-4 flex flex-col sm:flex-row gap-3.5">
                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-extrabold text-sm shadow-lg shadow-sky-600/25 active:scale-95 transition-all text-center"
                >
                  <CalendarCheck className="w-5 h-5" />
                  <span>{delivery === 'uncertain' || delivery === 'failed' ? 'Retry' : 'Send inquiry'}</span>
                </button>

                <a
                  href={getInquiryLink(
                    `Hello Ibrahim! I would like to book ${
                      bookingType === 'tour' ? currentTour.title : `${pickupLocation} to ${dropoffLocation}`
                    }. Can you check availability?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] active:bg-[#1caa50] text-white font-extrabold text-sm shadow-lg shadow-emerald-500/25 active:scale-95 transition-all text-center"
                >
                  <MessageCircle className="w-5 h-5 fill-current" />
                  <span>Inquire via {INQUIRY_CHANNEL}</span>
                </a>
              </div>
              </fieldset>
            </form>
          </div>

          {/* 4. Live Summary Sidebar */}
          <div className="lg:col-span-4 sticky top-24 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-lg space-y-6">
              <div>
                <span className="text-xs font-bold text-sky-600 uppercase tracking-wider block mb-1">
                  Live Request Summary
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {bookingType === 'tour' ? currentTour.title : `${pickupLocation} → ${dropoffLocation}`}
                </h3>
                <span className="text-xs text-slate-500 mt-1 block">
                  {bookingType === 'tour'
                    ? `${currentTour.category} • ${currentTour.duration}`
                    : `${vehicleLabel} • ${transfer.showDuration ? currentRoute.durationEstimate : 'Quote on request'}`}
                </span>
              </div>

              {bookingType === 'transport' && transfer.upgradedFrom && <p role="status">Upgraded from {VEHICLE_LABELS[transfer.upgradedFrom]} to {vehicleLabel} for {passengers} passengers.</p>}
              {bookingType === 'tour' && currentTour.startingPrice !== undefined && <p>From {formatPrice(currentTour.startingPrice)} · published package minimum</p>}

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-baseline justify-between">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Estimated Rate
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-slate-900">
                      {estimateLabel}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {bookingType === 'transport' && transfer.amount !== null && 'total per vehicle'}
                    </span>
                  </div>
                </div>

                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                  Pay on Arrival
                </span>
              </div>

              {/* Dynamic Details List */}
              <div className="space-y-2.5 text-xs text-slate-600 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Date:</span>
                  <span className="font-bold text-slate-900">
                    {bookingType === 'tour' ? tourDate || 'Not selected' : transportDate || 'Not selected'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Time:</span>
                  <span className="font-bold text-slate-900">
                    {bookingType === 'tour' ? tourTime : transportTime}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Party Size:</span>
                  <span className="font-bold text-slate-900">
                    {bookingType === 'tour'
                      ? `${adults} Adults${children !== '0' ? `, ${children} Children` : ''}`
                      : `${passengers} Passengers (${luggageCount})`}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Guest Name:</span>
                  <span className="font-bold text-slate-900">
                    {fullName || 'Your Name'}
                  </span>
                </div>
              </div>

              {/* Trust badges */}
              <div className="space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>100% Private tour / vehicle</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Zero advance credit card charge</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Contact Ibrahim via {INQUIRY_CHANNEL}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
