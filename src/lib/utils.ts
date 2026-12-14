import { OPERATOR } from './constants';

/**
 * Formats a number as a USD price string (e.g. $160).
 */
export function formatPrice(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

/**
 * Opens the configured inquiry channel with an optional prefilled message.
 */
export function getInquiryLink(message?: string): string {
  const phone = OPERATOR.whatsapp.replace(/[^0-9]/g, '');
  if (!phone) {
    const subject = encodeURIComponent('Zanzibar booking inquiry');
    return `mailto:${OPERATOR.email}?subject=${subject}&body=${encodeURIComponent(message ?? '')}`;
  }
  const base = `https://wa.me/${phone}`;
  if (!message) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message)}`;
}

/**
 * Generates a prefilled message for inquiring or booking a specific tour.
 */
export function getTourInquiryLink(tourTitle: string): string {
  const message = `Hello Ibrahim! I am interested in booking the "${tourTitle}" tour with Ibrahim Tours Zanzibar. Could you please let me know availability and details?`;
  return getInquiryLink(message);
}

/**
 * Generates a prefilled message for inquiring or booking a transfer between two locations.
 */
export function getTransferInquiryLink(origin: string, destination: string, vehicle?: string): string {
  const message = `Hello Ibrahim! I would like to book a private transfer from ${origin} to ${destination}${vehicle ? ` by ${vehicle}` : ''}. Could you please confirm availability and vehicle options?`;
  return getInquiryLink(message);
}
