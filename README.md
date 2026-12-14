# Ibrahim Tours Zanzibar

A Next.js catalog for private tours and transfers. The booking form validates and prices inquiries on the server and sends them to a fixed operator inbox through Resend. Guests can send an editable draft by WhatsApp or email if automatic delivery is unavailable. Ibrahim confirms availability manually.

## Operator contact

Set NEXT_PUBLIC_OPERATOR_WHATSAPP and NEXT_PUBLIC_OPERATOR_PHONE to verified international numbers in .env.local or the build environment. Rebuild after changing them. With no WhatsApp number, inquiries open an email draft addressed to the business email in src/lib/constants.ts. Call links appear when a phone number is configured.

## Booking delivery and launch

Copy .env.example to .env.local for development. Set RESEND_API_KEY, BOOKING_FROM_EMAIL (a verified sender), and BOOKING_TO_EMAIL (the operator inbox) in the server environment. RESEND_API_URL and BOOKING_PROVIDER_TIMEOUT_MS override the endpoint and deadline for testing. Keep credentials out of public variables. The provider receives the same idempotency key on an unchanged retry. The contact page continues to prepare direct messages.

Before enabling delivery, submit an authorized staging inquiry, confirm it arrives in the intended inbox, and reply to the guest address. Confirm the production domain, phone and WhatsApp number with Ibrahim. Configure hosting rate limits on POST /api/bookings before opening public traffic.

## Development and verification

Use Node.js 22 and run npm ci, then npm run dev. For production checks run npx next typegen, npx tsc --noEmit, npm run lint -- --max-warnings 0, npm run build, npx playwright install chromium, and npm test. The browser suite launches local production servers and a mock email provider. Tests exercise both configured and unconfigured delivery without sending live email.

## Catalog and photography

Maintain tours in src/lib/constants.ts and transfers in src/lib/transfer-routes.ts. Only published tiers produce a numeric booking estimate. Children, custom itineraries and groups without a matching rate require confirmation from Ibrahim.

The Stone Town waterfront photograph was released into the public domain by Lubumbashi. [Original photograph](https://commons.wikimedia.org/wiki/File:Stone_Town_Panorama.jpg)
