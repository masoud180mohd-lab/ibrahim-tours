import { expect, test } from '@playwright/test';
import { ALL_TOURS, FEATURED_PACKAGES, TRANSFER_ROUTES } from '../src/lib/constants';
import { tourEstimate, vehicleForParty } from '../src/lib/pricing';

test('only published party sizes and fares produce estimates', () => {
  const pricing = { single: 120, couple: 160, group5to10: 40, group20: 30 };
  for (const [size, total] of [[1,120],[2,160],[3,null],[4,null],[5,200],[7,280],[10,400],[11,null],[19,null],[20,600],[21,null]] as const) {
    expect(tourEstimate(pricing, size, 0)).toBe(total);
  }
  expect(tourEstimate(pricing, 2, 1)).toBeNull();
  expect(tourEstimate(undefined, 2, 0)).toBeNull();
  expect(tourEstimate({ ...pricing, group20: undefined }, 20, 0)).toBeNull();
  expect([0,1,3,4,6,7,12,13,25,26].map(count => vehicleForParty(count))).toEqual([
    null,'van1to3','van1to3','van4to6','van4to6','miniBus7to12','miniBus7to12','bigBus13to25','bigBus13to25',null,
  ]);
});

test('all public pages, detail pages and sharing image resolve', async ({ request }) => {
  const paths = ['/', '/tours', '/transportation', '/about', '/contact', '/reviews', '/book', '/faq', '/tour-preview.png',
    ...ALL_TOURS.map(t => '/tours/' + t.slug), ...TRANSFER_ROUTES.map(r => '/transportation/' + r.slug)];
  for (const path of paths) expect((await request.get(path)).status(), path).toBe(200);
  expect((await request.get('/tours/missing-tour')).status()).toBe(404);
});

test('featured and footer links preserve the experience', async ({ page, request }) => {
  await page.goto('/');
  const footerLinks = await page.locator('footer a[href^="/tours/"]').evaluateAll(links => links.map(a => a.getAttribute('href')!));
  for (const href of footerLinks) expect((await request.get(href)).ok()).toBeTruthy();
  await expect(page.locator('#featured-tours article')).toHaveCount(8);
  for (const tour of FEATURED_PACKAGES) {
    const card = page.locator('#featured-tours article').filter({ has: page.getByRole('heading', { name: tour.title, exact: true }) });
    await card.getByRole('link', { name: 'Book Now' }).click();
    await expect(page.locator('#select-tour')).toHaveValue(tour.slug);
    await page.goto('/');
  }
});

test('category links and mobile menu work with a keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open Navigation Menu' });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Close navigation menu' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(toggle).toBeFocused();
  await page.getByRole('link', { name: /Browse Nature & Wildlife/ }).click();
  await expect(page.locator('article')).toHaveCount(ALL_TOURS.filter(t => t.category === 'Nature & Wildlife').length);
});

test('tour validation, pricing, draft and editing agree', async ({ page }) => {
  await page.goto('/book?tour=stone-town-tour');
  await page.locator('#adults-count').fill('4');
  await expect(page.getByText('Request a quote', { exact: true })).toBeVisible();
  await page.locator('#adults-count').fill('7');
  await expect(page.getByText('7 × $40 = $280 total', { exact: true })).toBeVisible();
  await page.locator('#children-count').fill('1');
  await expect(page.getByText('Request a quote', { exact: true })).toBeVisible();
  for (const [id, value] of Object.entries({ 'tour-date': '2020-01-01', 'hotel-location': 'Test hotel', 'full-name': 'Test guest', 'phone-number': '+123456789', 'email-address': 'guest@example.invalid' })) {
    await page.locator('#' + id).fill(value);
  }
  const prepare = page.getByRole('button', { name: 'Send inquiry' });
  await prepare.click();
  await expect(page.locator('#tour-date:invalid')).toHaveCount(1);
  await page.locator('#tour-date').fill('2099-02-01');
  await prepare.click();
  await expect(page.getByRole('heading', { name: 'Booking message prepared' })).toBeVisible();
  const href = await page.getByRole('link', { name: /Open email draft|Open WhatsApp to send/ }).getAttribute('href');
  const url = new URL(href!);
  if (url.protocol === 'mailto:') {
    expect(url.pathname).toBe('info@ibrahimtours.co.tz');
  } else {
    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toMatch(/^\/\d+$/);
  }
  const body = url.searchParams.get('text') ?? url.searchParams.get('body');
  for (const value of ['guest@example.invalid', '08:30 AM (Standard)', '7 adults, 1 child', 'Request a quote', 'Test hotel']) expect(body).toContain(value);
  await page.getByRole('button', { name: 'Edit request' }).click();
  await expect(page.locator('#full-name')).toHaveValue('Test guest');
});

test('transfer links and calculator preserve route, vehicle and quote', async ({ page }) => {
  await page.goto('/transportation');
  await page.getByRole('link', { name: 'Book a Transfer' }).click();
  await expect(page.locator('#select-route-template')).toBeVisible();
  await page.goto('/transportation');
  await page.locator('#route-select').selectOption('trans-3');
  await page.getByRole('button', { name: /13–25 Passengers/ }).click();
  await page.getByRole('link', { name: 'Request This Transfer' }).click();
  await expect(page.locator('#select-route-template')).toHaveValue('trans-3');
  await expect(page.locator('#pickup-location')).toHaveValue('Stone Town');
  await expect(page.locator('#dropoff-location')).toHaveValue('Nungwi / Kendwa');
  await page.locator('#transport-passengers').fill('9');
  await expect(page.getByText('$100', { exact: true })).toBeVisible();
  await page.locator('#dropoff-location').fill('Custom pickup');
  await expect(page.getByText('Request a quote', { exact: true })).toBeVisible();
  await page.goto('/book?transfer=' + encodeURIComponent('Stone Town to Nungwi / Kendwa'));
  await expect(page.locator('#select-route-template')).toHaveValue('trans-3');
  await page.goto('/book?tour=unknown');
  await expect(page.getByText(/This booking link is unavailable/)).toBeVisible();
});

test('home and route-list booking links select each advertised transfer', async ({ page }) => {
  for (const [source, expectedCount] of [['/', 3], ['/transportation', 12]] as const) {
    await page.goto(source);
    const links = await page.getByRole('link', { name: 'Book Route', exact: true }).evaluateAll(
      elements => elements.map(element => element.getAttribute('href')!)
    );
    expect(links).toHaveLength(expectedCount);
    expect(new Set(links).size).toBe(expectedCount);
    for (const href of links) {
      const id = new URL(href, 'http://localhost').searchParams.get('route');
      const route = TRANSFER_ROUTES.find(item => item.id === id)!;
      await page.goto(href);
      await expect(page.locator('#pickup-location')).toHaveValue(route.origin);
      await expect(page.locator('#dropoff-location')).toHaveValue(route.destination);
    }
  }
});

test('transfer submission preserves passengers, vehicle and price', async ({ page }) => {
  await page.goto('/book?route=trans-3&vehicle=bigBus13to25');
  for (const [id, value] of Object.entries({ 'transport-date': '2099-02-01', 'transport-passengers': '17', 'full-name': 'Test guest', 'phone-number': '+123456789', 'email-address': 'guest@example.invalid' })) {
    await page.locator('#' + id).fill(value);
  }
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  const summary = page.locator('pre');
  for (const detail of ['Bus (13–25)', '17', '$100', 'Stone Town', 'Nungwi / Kendwa', 'guest@example.invalid']) await expect(summary).toContainText(detail);
});

test('contact form prepares an addressed draft and the photo loads', async ({ page, request }) => {
  const image = await request.get('/stone-town.jpg');
  expect(image.headers()['content-type']).toContain('image/jpeg');
  expect(image.ok()).toBeTruthy();
  await page.goto('/contact');
  await page.locator('#contact-name').fill('Test Guest');
  await page.locator('#contact-email').fill('guest@example.invalid');
  await page.locator('#contact-message').fill('Which tours visit Stone Town?');
  await page.getByRole('button', { name: 'Prepare inquiry' }).click();
  const draft = new URL((await page.getByRole('link', { name: 'Open prepared message' }).getAttribute('href'))!);
  expect(draft.searchParams.get('body') ?? draft.searchParams.get('text')).toContain('Which tours visit Stone Town?');
});
