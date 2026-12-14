import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ALL_TOURS, FEATURED_PACKAGES, TRANSFER_ROUTES, VEHICLES } from '../src/lib/constants';
import { contentPages, PREVIEW_IMAGE, SITE_URL } from '../src/lib/site';

test('legacy transfer addresses each redirect once and preserve the query', async ({ request }) => {
  const pairs = [
    ['/transport', '/transportation'], ['/transport?from=hotel', '/transportation?from=hotel'],
    ...TRANSFER_ROUTES.map(route => ['/transportation/' + route.id, '/transportation/' + route.slug]),
  ];
  for (const [source, destination] of pairs) {
    const response = await request.get(source, { maxRedirects: 0 });
    expect(response.status(), source).toBe(308);
    const target = new URL(response.headers().location, response.url());
    expect(target.pathname + target.search).toBe(destination);
    expect((await request.get(destination, { maxRedirects: 0 })).status()).toBe(200);
  }
  expect((await request.get('/transportation/missing')).status()).toBe(404);
});

test('crawl rules and sitemap contain only canonical public routes', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  const rules = await robots.text();
  for (const rule of ['Allow: /', 'Disallow: /api/', 'Sitemap: ' + SITE_URL + '/sitemap.xml']) expect(rules).toContain(rule);
  const xml = await request.get('/sitemap.xml');
  expect(xml.status()).toBe(200);
  const expected = ['/', ...Object.keys(contentPages), ...ALL_TOURS.map(t => '/tours/' + t.slug), ...TRANSFER_ROUTES.map(r => '/transportation/' + r.slug)];
  const urls = Array.from((await xml.text()).matchAll(/<loc>(.*?)<\/loc>/g), m => m[1]);
  expect(urls.sort()).toEqual(expected.map(path => new URL(path, SITE_URL).href).sort());
});

test('metadata, structured data and referenced local assets are valid', async ({ page, request }) => {
  test.setTimeout(90_000);
  const paths = ['/', ...Object.keys(contentPages), ...ALL_TOURS.map(t => '/tours/' + t.slug), ...TRANSFER_ROUTES.map(r => '/transportation/' + r.slug)];
  const assets = new Set([PREVIEW_IMAGE, ...ALL_TOURS.flatMap(t => t.image ? [t.image.src] : []), ...VEHICLES.flatMap(v => v.image ? [v.image] : [])]);
  for (const path of paths) {
    await page.goto(path === '/tours' ? '/tours?category=Beach%20%26%20Island' : path);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(new URL(canonical!).href, path).toBe(new URL(path, SITE_URL).href);
    expect((await page.title()).match(/Ibrahim Tours Zanzibar/g)).toHaveLength(1);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
    if (path === '/') expect(schema['@type']).toBe('TravelAgency');
    else {
      expect(schema['@type']).toBe('BreadcrumbList');
      expect(schema.itemListElement.at(-1).item).toBe(new URL(path, SITE_URL).href);
    }
    const image = await page.locator('meta[property="og:image"]').first().getAttribute('content');
    expect(new URL(image!).pathname).toBe(PREVIEW_IMAGE);
    assets.add(new URL(image!).pathname);
  }
  for (const asset of assets) {
    expect(existsSync(join('public', asset)), asset).toBeTruthy();
    expect((await request.get(asset)).status()).toBe(200);
  }
});

test('featured card, catalog, detail and booking agree on the two-adult fare', async ({ page }) => {
  const tour = ALL_TOURS.find(t => t.slug === 'stone-town-tour')!;
  const expected = '$' + tour.pricing!.couple + ' total for 2 adults';
  await page.goto('/tours');
  await expect(page.locator('#' + tour.slug)).toContainText(expected);
  await page.goto('/tours/' + tour.slug);
  await expect(page.getByText(expected, { exact: true }).first()).toBeVisible();
  await page.goto('/book?tour=' + tour.slug);
  await expect(page.getByText(expected, { exact: true })).toBeVisible();
  await page.goto('/');
  for (const item of FEATURED_PACKAGES) {
    const heading = page.getByRole('heading', { name: item.title, exact: true });
    const card = page.locator('#featured-tours article').filter({ has: heading });
    await expect(card.locator('a').first()).toHaveAttribute('href', '/tours/' + item.slug);
    await expect(heading.getByRole('link')).toHaveAttribute('href', '/tours/' + item.slug);
    if (item.pricing) await expect(card).toContainText('$' + item.pricing.couple + ' total for 2 adults');
  }
});

test('package minimum stays separate from the party estimate', async ({ page }) => {
  const tour = ALL_TOURS.find(t => !t.pricing && t.startingPrice)!;
  for (const path of ['/tours/' + tour.slug, '/book?tour=' + tour.slug]) {
    await page.goto(path);
    await expect(page.getByText('From $' + tour.startingPrice, { exact: false }).first()).toBeVisible();
    await expect(page.getByText('Request a quote', { exact: true }).first()).toBeVisible();
  }
});

test('vehicle upgrade and quote-only routes update the summary', async ({ page }) => {
  const route = TRANSFER_ROUTES[2];
  await page.goto('/book?route=' + route.slug + '&vehicle=van1to3');
  await expect(page.locator('#select-route-template')).toHaveValue(route.id);
  await page.locator('#transport-passengers').fill('9');
  await expect(page.getByRole('status')).toContainText('Upgraded from Van (1–3) to Minibus (7–12)');
  await expect(page.getByText('$75', { exact: true })).toBeVisible();
  const summary = page.getByText('Live Request Summary').locator('../..');
  await expect(summary).toContainText(route.durationEstimate);
  await page.locator('#dropoff-location').fill('Different hotel');
  await expect(summary).toContainText('Request a quote');
  await expect(summary).not.toContainText(route.durationEstimate);
  await page.locator('#dropoff-location').fill(route.destination);
  await page.locator('#transport-passengers').fill('26');
  await expect(summary).toContainText('Request a quote');
  await expect(summary).not.toContainText(route.durationEstimate);
});
