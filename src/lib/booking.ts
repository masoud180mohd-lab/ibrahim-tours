import { ALL_TOURS, TRANSFER_ROUTES } from './constants';
import {
  describeTourEstimate,
  describeTransferEstimate,
  isVehicleTier,
  VEHICLE_LABELS,
  type TourEstimateDetails,
  type TransferEstimateDetails,
  type VehicleTier,
} from './pricing';
import type { Tour, TransferRoute } from './types';
import { formatPrice } from './utils';

export interface TourBookingPayload {
  type: 'tour';
  idempotencyKey: string;
  tourSlug: string;
  date: string;
  time: string;
  adults: number;
  children: number;
  hotelLocation: string;
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  specialRequests?: string;
  website?: string;
}

export interface TransportBookingPayload {
  type: 'transport';
  idempotencyKey: string;
  routeId: string;
  pickupLocation: string;
  dropoffLocation: string;
  date: string;
  time: string;
  passengers: number;
  luggageCount: string;
  requestedVehicle?: VehicleTier;
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  specialRequests?: string;
  website?: string;
}

export type BookingPayload = TourBookingPayload | TransportBookingPayload;

export type ValidatedBooking =
  | {
      type: 'tour';
      idempotencyKey: string;
      tour: Tour;
      date: string;
      time: string;
      adults: number;
      children: number;
      hotelLocation: string;
      fullName: string;
      email: string;
      phone: string;
      country: string;
      specialRequests: string;
      estimate: TourEstimateDetails;
    }
  | {
      type: 'transport';
      idempotencyKey: string;
      route: TransferRoute;
      standardRoute: boolean;
      pickupLocation: string;
      dropoffLocation: string;
      date: string;
      time: string;
      passengers: number;
      luggageCount: string;
      requestedVehicle?: VehicleTier;
      fullName: string;
      email: string;
      phone: string;
      country: string;
      specialRequests: string;
      estimate: TransferEstimateDetails;
    };

export function todayInZanzibar(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Dar_es_Salaam',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function cleanString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function parseInteger(value: unknown): number {
  return typeof value === 'number' && Number.isSafeInteger(value) ? value : NaN;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IDEMPOTENCY_KEY_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function validateBookingPayload(
  input: unknown,
  now: Date = new Date()
): { ok: true; data: ValidatedBooking } | { ok: false; errors: Record<string, string> } {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: { form: 'Invalid booking payload.' } };
  }

  const raw = input as Record<string, unknown>;
  const errors: Record<string, string> = {};

  if (raw.website !== undefined && raw.website !== '') {
    return { ok: false, errors: { form: 'Unable to process this request.' } };
  }

  const idempotencyKey = cleanString(raw.idempotencyKey);
  if (!IDEMPOTENCY_KEY_RE.test(idempotencyKey)) {
    errors.idempotencyKey = 'Submission reference key is invalid.';
  }

  const fullName = cleanString(raw.fullName);
  if (!fullName || fullName.length > 120) {
    errors.fullName = 'Full name is required';
  }

  const email = cleanString(raw.email);
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    errors.email = 'Please enter a valid email address';
  }

  const phone = cleanString(raw.phone);
  if (phone.length < 5 || phone.length > 40) {
    errors.phone = 'Phone or WhatsApp number is required for confirmation';
  }

  const country = cleanString(raw.country);
  if (raw.country !== undefined && (typeof raw.country !== 'string' || country.length > 80)) {
    errors.country = 'Country name is too long';
  }

  const specialRequests = cleanString(raw.specialRequests);
  if (raw.specialRequests !== undefined && (typeof raw.specialRequests !== 'string' || raw.specialRequests.length > 1000)) {
    errors.specialRequests = 'Special requests must be 1000 characters or fewer';
  }

  const today = todayInZanzibar(now);

  if (raw.type === 'tour') {
    const tourSlug = cleanString(raw.tourSlug);
    const tour = ALL_TOURS.find((item) => item.slug === tourSlug);
    if (!tour) {
      errors.tourSlug = 'Please select a valid tour package';
    }

    const date = cleanString(raw.date);
    if (!isValidCalendarDate(date) || date < today) {
      errors.tourDate = 'Choose today or a future tour date';
    }

    const time = cleanString(raw.time);
    if (!time || time.length > 60) {
      errors.tourTime = 'Please choose a preferred departure time';
    }

    const adults = parseInteger(raw.adults);
    if (!Number.isSafeInteger(adults) || adults < 1) {
      errors.adults = 'Enter at least 1 adult';
    }

    const children = parseInteger(raw.children);
    if (!Number.isSafeInteger(children) || children < 0) {
      errors.children = 'Enter 0 or more children';
    }

    const hotelLocation = cleanString(raw.hotelLocation);
    if (!hotelLocation || hotelLocation.length > 200) {
      errors.hotelLocation = 'Please provide your hotel name or pickup area';
    }

    if (Object.keys(errors).length > 0 || !tour) {
      return { ok: false, errors };
    }

    const estimate = describeTourEstimate(tour.pricing, adults, children);

    return {
      ok: true,
      data: {
        type: 'tour',
        idempotencyKey,
        tour,
        date,
        time,
        adults,
        children,
        hotelLocation,
        fullName,
        email,
        phone,
        country,
        specialRequests,
        estimate,
      },
    };
  }

  if (raw.type === 'transport') {
    const routeId = cleanString(raw.routeId);
    const route = TRANSFER_ROUTES.find((item) => item.id === routeId);
    if (!route) {
      errors.routeId = 'Please select a valid transfer route';
    }

    const pickupLocation = cleanString(raw.pickupLocation);
    if (!pickupLocation || pickupLocation.length > 200) {
      errors.pickupLocation = 'Pickup location is required';
    }

    const dropoffLocation = cleanString(raw.dropoffLocation);
    if (!dropoffLocation || dropoffLocation.length > 200) {
      errors.dropoffLocation = 'Drop-off location is required';
    }

    const date = cleanString(raw.date);
    if (!isValidCalendarDate(date) || date < today) {
      errors.transportDate = 'Choose today or a future transfer date';
    }

    const time = cleanString(raw.time);
    if (time.length > 80) {
      errors.transportTime = 'Pickup time or flight number is too long';
    }

    const passengers = parseInteger(raw.passengers);
    if (!Number.isSafeInteger(passengers) || passengers < 1) {
      errors.passengers = 'Enter at least 1 passenger';
    }

    const luggageCount = cleanString(raw.luggageCount);
    if (!luggageCount || luggageCount.length > 40) {
      errors.luggageCount = 'Please select your luggage count';
    }

    let requestedVehicle: VehicleTier | undefined;
    if (raw.requestedVehicle !== undefined && raw.requestedVehicle !== null && raw.requestedVehicle !== '') {
      if (typeof raw.requestedVehicle === 'string' && isVehicleTier(raw.requestedVehicle)) {
        requestedVehicle = raw.requestedVehicle;
      } else {
        errors.requestedVehicle = 'Invalid vehicle tier';
      }
    }

    if (Object.keys(errors).length > 0 || !route) {
      return { ok: false, errors };
    }

    const standardRoute =
      pickupLocation === route.origin && dropoffLocation === route.destination;
    const estimate = describeTransferEstimate(
      route,
      passengers,
      standardRoute,
      requestedVehicle
    );

    return {
      ok: true,
      data: {
        type: 'transport',
        idempotencyKey,
        route,
        standardRoute,
        pickupLocation,
        dropoffLocation,
        date,
        time: time || 'Not specified',
        passengers,
        luggageCount,
        requestedVehicle,
        fullName,
        email,
        phone,
        country,
        specialRequests,
        estimate,
      },
    };
  }

  return { ok: false, errors: { type: 'Service type must be tour or transport' } };
}

export function formatBookingEmail(validated: ValidatedBooking): {
  subject: string;
  text: string;
} {
  if (validated.type === 'tour') {
    const estimateLine = validated.estimate.breakdown ?? validated.estimate.label;
    const lines = [
      'New Tour Booking Inquiry — Ibrahim Tours Zanzibar',
      '===================================================',
      `Tour: ${validated.tour.title} (${validated.tour.duration}, ${validated.tour.category})`,
      `Date (Zanzibar / EAT): ${validated.date}`,
      `Preferred Time: ${validated.time}`,
      `Party: ${validated.adults} Adult${validated.adults === 1 ? '' : 's'}, ${validated.children} Child${validated.children === 1 ? '' : 'ren'}`,
      `Hotel / Pickup Area: ${validated.hotelLocation}`,
      `Estimated Quote: ${estimateLine}`,
      ...(validated.tour.startingPrice !== undefined
        ? [`Published Package Minimum: From ${formatPrice(validated.tour.startingPrice)}`]
        : []),
      '',
      'Guest Contact Details',
      '---------------------',
      `Name: ${validated.fullName}${validated.country ? ` (${validated.country})` : ''}`,
      `Email: ${validated.email}`,
      `Phone / WhatsApp: ${validated.phone}`,
      `Special Requests: ${validated.specialRequests || 'None'}`,
      '',
      `Inquiry ID: ${validated.idempotencyKey}`,
    ];

    return {
      subject: `Tour Inquiry: ${validated.tour.title} on ${validated.date} (${validated.fullName})`,
      text: lines.join('\n'),
    };
  }

  const upgradeNote = validated.estimate.upgradedFrom
    ? ` (Upgraded from ${VEHICLE_LABELS[validated.estimate.upgradedFrom]} for ${validated.passengers} passengers)`
    : '';

  const lines = [
    'New Transfer Booking Inquiry — Ibrahim Tours Zanzibar',
    '=======================================================',
    `Route: ${validated.pickupLocation} -> ${validated.dropoffLocation}`,
    `Route Type: ${validated.standardRoute ? 'Standard fixed route' : 'Custom pickup/drop-off'}`,
    ...(validated.estimate.showDuration
      ? [`Estimated Duration: ${validated.route.durationEstimate} (${validated.route.distanceKm} km)`]
      : []),
    `Date (Zanzibar / EAT): ${validated.date}`,
    `Pickup Time / Flight #: ${validated.time}`,
    `Passengers: ${validated.passengers}`,
    `Luggage: ${validated.luggageCount}`,
    `Vehicle: ${validated.estimate.vehicleLabel}${upgradeNote}`,
    `Estimated Quote: ${validated.estimate.label}${validated.estimate.amount !== null ? ' (per vehicle)' : ''}`,
    '',
    'Guest Contact Details',
    '---------------------',
    `Name: ${validated.fullName}${validated.country ? ` (${validated.country})` : ''}`,
    `Email: ${validated.email}`,
    `Phone / WhatsApp: ${validated.phone}`,
    `Special Requests: ${validated.specialRequests || 'None'}`,
    '',
    `Inquiry ID: ${validated.idempotencyKey}`,
  ];

  return {
    subject: `Transfer Inquiry: ${validated.pickupLocation} to ${validated.dropoffLocation} on ${validated.date} (${validated.fullName})`,
    text: lines.join('\n'),
  };
}
