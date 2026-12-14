import { NextResponse } from 'next/server';
import { formatBookingEmail, validateBookingPayload } from '@/lib/booking';

export const runtime = 'nodejs';

const DEFAULT_RESEND_URL = 'https://api.resend.com/emails';
const DEFAULT_TIMEOUT_MS = 10_000;

function parseTimeoutMs(): number {
  const raw = process.env.BOOKING_PROVIDER_TIMEOUT_MS?.trim();
  if (!raw) return DEFAULT_TIMEOUT_MS;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_TIMEOUT_MS;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { status: 'validation_error', errors: { form: 'Invalid JSON request body.' } },
      { status: 400 }
    );
  }

  const validation = validateBookingPayload(body);
  if (!validation.ok) {
    return NextResponse.json(
      { status: 'validation_error', errors: validation.errors },
      { status: 400 }
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.BOOKING_FROM_EMAIL?.trim();
  const to = process.env.BOOKING_TO_EMAIL?.trim();

  if (!apiKey || !from || !to) {
    return NextResponse.json(
      {
        status: 'unconfigured',
        message: 'Automated email delivery is not configured yet.',
      },
      { status: 503 }
    );
  }

  const validated = validation.data;
  const { subject, text } = formatBookingEmail(validated);
  const resendUrl = process.env.RESEND_API_URL?.trim() || DEFAULT_RESEND_URL;
  const timeoutMs = parseTimeoutMs();

  try {
    const response = await fetch(resendUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': validated.idempotencyKey,
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: validated.email,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          status: 'failed',
          message: 'We could not deliver your inquiry automatically right now.',
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        status: 'sent',
        estimateLabel: validated.estimate.label,
        breakdown:
          validated.type === 'tour' ? validated.estimate.breakdown : null,
        vehicleLabel:
          validated.type === 'transport' ? validated.estimate.vehicleLabel : null,
      },
      { status: 200 }
    );
  } catch (error) {
    const isTimeoutOrNetwork =
      error instanceof Error &&
      (error.name === 'TimeoutError' ||
        error.name === 'AbortError' ||
        error.name === 'TypeError');

    return NextResponse.json(
      {
        status: isTimeoutOrNetwork ? 'uncertain' : 'failed',
        message: isTimeoutOrNetwork
          ? "We couldn't verify whether your inquiry was sent."
          : 'We could not deliver your inquiry automatically right now.',
      },
      { status: isTimeoutOrNetwork ? 504 : 502 }
    );
  }
}
