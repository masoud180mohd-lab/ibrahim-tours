import type { MetadataRoute } from 'next';
import { ALL_TOURS, TRANSFER_ROUTES } from '@/lib/constants';
import { contentPages, SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...Object.keys(contentPages),
    ...ALL_TOURS.map(tour => '/tours/' + tour.slug),
    ...TRANSFER_ROUTES.map(route => '/transportation/' + route.slug),
  ].map(path => ({ url: new URL(path, SITE_URL).href }));
}
