import { TRANSFER_ROUTES } from '../src/lib/constants';
import { createServer, type Server } from 'node:http';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4318' });

type Mail = { to: string[]; from: string; reply_to: string; text: string };
const attempts: { key: string; mail: Mail }[] = [];
const accepted = new Set<string>();
let provider: Server;
let mode: 'success' | 'reject' | 'timeout' = 'success';

test.beforeAll(async () => {
  provider = createServer(async (req, res) => {
    if (req.url !== '/emails' || req.headers.authorization !== 'Bearer local-test') {
      res.writeHead(403).end();
      return;
    }
    let body = '';
    for await (const chunk of req) body += chunk;
    const key = String(req.headers['idempotency-key']);
    attempts.push({ key, mail: JSON.parse(body) });
    if (mode === 'reject') { res.writeHead(422).end(); return; }
    // Model acceptance followed by a lost response. A retry may already be on file.
    accepted.add(key);
    if (mode === 'timeout') return;
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ id: key }));
  });
  provider.listen(4319, '127.0.0.1');
  await once(provider, 'listening');
});
test.beforeEach(() => { mode = 'success'; attempts.length = 0; accepted.clear(); });
test.afterAll(async () => {
  provider.closeAllConnections();
  await new Promise<void>(done => provider.close(() => done()));
});

const guest = { fullName: 'Test guest', email: 'guest@example.invalid', phone: '+123456789' };
const tour = { ...guest, type: 'tour', tourSlug: 'stone-town-tour', hotelLocation: 'Test hotel',
  date: '2099-02-01', time: '08:30 AM (Standard)', adults: 7, children: 0 };

async function fillTour(page: Page) {
  await page.goto('/book?tour=stone-town-tour');
  for (const [id, value] of Object.entries({ 'tour-date': tour.date, 'hotel-location': tour.hotelLocation,
    'full-name': guest.fullName, 'email-address': guest.email, 'phone-number': guest.phone })) {
    await page.locator('#' + id).fill(value);
  }
}

test('API delivers the server price to the fixed inbox and rejects invalid inputs', async ({ request }) => {
  const key = randomUUID();
  const valid = { ...tour, idempotencyKey: key };
  const response = await request.post('/api/bookings', { data: { ...valid, amount: 1, to: 'other@example.invalid' } });
  expect(response.status()).toBe(200);
  expect((await response.json()).status).toBe('sent');
  expect(attempts[0]).toMatchObject({ key, mail: { from: 'sender@example.invalid', to: ['operator@example.invalid'], reply_to: guest.email } });
  expect(attempts[0].mail.text).toContain('7 × $40 = $280 total');
  for (const invalid of [{ adults: 3.5 }, { adults: '2' }, { children: -1 }, { date: '2099-02-30' }, { date: '2000-01-01' },
    { website: 'trap' }, { specialRequests: 'a'.repeat(1001) }, { email: 'invalid' }, { tourSlug: 'unknown' }, { idempotencyKey: 'bad' }]) {
    const bad = await request.post('/api/bookings', { data: { ...valid, ...invalid } });
    expect(bad.status()).toBe(400);
    expect((await bad.json()).status).toBe('validation_error');
  }
  expect(attempts).toHaveLength(1);
});

test('transfer email prices come from the catalog, including upgrades and custom quotes', async ({ request }) => {
  const route = TRANSFER_ROUTES[2];
  const transfer = {
    ...guest, type: 'transport', routeId: route.id, date: tour.date, time: '09:30',
    passengers: 9, requestedVehicle: 'van1to3', luggageCount: '1-2 Bags',
    pickupLocation: route.origin, dropoffLocation: route.destination, price: 1,
  };
  for (const change of [{}, { passengers: 26 }, { pickupLocation: 'Hotel entrance' }]) {
    const response = await request.post('/api/bookings', {
      data: { ...transfer, ...change, idempotencyKey: randomUUID() },
    });
    expect(response.status()).toBe(200);
    const text = attempts.at(-1)!.mail.text;
    if (Object.keys(change).length === 0) {
      expect(text).toContain('Minibus (7–12) (Upgraded from Van (1–3)');
      expect(text).toContain('Estimated Quote: $75 (per vehicle)');
      expect(text).toContain(route.durationEstimate);
    } else {
      expect(text).toContain('Estimated Quote: Request a quote');
      expect(text).not.toContain('Estimated Duration:');
    }
  }
});

test('a browser connection failure retains the request for manual delivery', async ({ page }) => {
  await fillTour(page);
  await page.route('**/api/bookings', route => route.abort('failed'));
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.getByText("We couldn't verify whether your inquiry was sent.")).toBeVisible();
  await page.getByRole('button', { name: 'Open manual draft' }).click();
  await expect(page.locator('pre')).toContainText(tour.hotelLocation);
  expect(attempts).toHaveLength(0);
});

test('uncertain retry reuses the key, double submissions deliver one inquiry', async ({ page }) => {
  await fillTour(page);
  mode = 'timeout';
  const result = page.waitForResponse(r => r.url().endsWith('/api/bookings'));
  await page.locator('form').evaluate(form => {
    if (!(form instanceof HTMLFormElement)) throw new Error("Booking form missing");
    form.requestSubmit();
    form.requestSubmit();
  });
  expect((await result).status()).toBe(504);
  await expect(page.getByText("We couldn't verify whether your inquiry was sent.")).toBeVisible();
  await expect(page.locator('#full-name')).toHaveValue(guest.fullName);
  expect(attempts).toHaveLength(1);
  mode = 'success';
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByRole('heading', { name: 'Inquiry sent. Ibrahim will confirm availability.' })).toBeVisible();
  expect(attempts).toHaveLength(2);
  expect(attempts[1]).toEqual(attempts[0]);
  expect(accepted.size).toBe(1);
});

test('provider rejection preserves the draft and editing rotates the key', async ({ page }) => {
  await fillTour(page);
  mode = 'reject';
  const result = page.waitForResponse(r => r.url().endsWith('/api/bookings'));
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  expect((await result).status()).toBe(502);
  await page.getByRole('button', { name: 'Open manual draft' }).click();
  await expect(page.locator('pre')).toContainText(guest.email);
  await page.getByRole('button', { name: 'Edit request' }).click();
  await page.locator('#hotel-location').fill('Updated hotel');
  await page.locator('#hotel-location').fill(tour.hotelLocation);
  mode = 'success';
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.getByRole('heading', { name: /Inquiry sent/ })).toBeVisible();
  expect(attempts[1].key).not.toBe(attempts[0].key);
});

test('server validation focuses the field and retains other answers', async ({ page }) => {
  await fillTour(page);
  await page.locator('#phone-number').fill('1');
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.locator('#phone-number')).toBeFocused();
  await expect(page.locator('#booking-feedback')).toContainText('Phone');
  await expect(page.locator('#hotel-location')).toHaveValue(tour.hotelLocation);
  expect(attempts).toHaveLength(0);
});

test('missing credentials yields an editable manual inquiry', async ({ page }) => {
  await page.goto('http://127.0.0.1:4317/book');
  for (const [id, value] of Object.entries({ 'tour-date': tour.date, 'hotel-location': tour.hotelLocation, 'full-name': guest.fullName, 'email-address': guest.email, 'phone-number': guest.phone })) {
    await page.locator('#' + id).fill(value);
  }
  const result = page.waitForResponse(r => r.url().endsWith('/api/bookings'));
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  expect((await result).status()).toBe(503);
  await expect(page.getByRole('heading', { name: 'Booking message prepared' })).toBeVisible();
  await page.getByRole('button', { name: 'Edit request' }).click();
  await expect(page.locator('#email-address')).toHaveValue(guest.email);
  expect(attempts).toHaveLength(0);
});
