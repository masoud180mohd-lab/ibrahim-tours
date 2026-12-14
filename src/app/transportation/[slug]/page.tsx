import { Breadcrumbs } from '@/components/seo/JsonLd';
import { PREVIEW_IMAGE } from '@/lib/site';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TRANSFER_ROUTES, OPERATOR } from '@/lib/constants';
import TransferDetail from '@/components/transport/TransferDetail';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Generate static params for all 12 transfer routes
export async function generateStaticParams() {
  return TRANSFER_ROUTES.map((route) => ({
    slug: route.slug,
  }));
}

// Generate dynamic SEO metadata for each transfer route
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const route = TRANSFER_ROUTES.find((r) => r.slug === slug);

  if (!route) {
    return {
      title: 'Transfer Route Not Found',
      description: 'The requested Zanzibar transfer route could not be found.',
    };
  }

  const routeTitle = `${route.origin} to ${route.destination}`;

  return {
    title: `${routeTitle} Private Transfer`,
    description: `Book direct private transfer from ${route.origin} to ${route.destination} (${route.distanceKm} km, ${route.durationEstimate}). Clean AC van & bus options with zero advance payment.`,
    alternates: { canonical: `/transportation/${route.slug}` },
    keywords: [
      routeTitle,
      'Zanzibar Airport Transfer',
      'Zanzibar Taxi',
      'Private Transport Zanzibar',
      OPERATOR.businessName,
    ],
    openGraph: {
      images: [PREVIEW_IMAGE],
      title: `${routeTitle} - Private Zanzibar Transfer`,
      description: `Fixed-rate private transport from ${route.origin} to ${route.destination}. Free flight tracking and meet & greet included.`,
      url: `https://ibrahimtours.co.tz/transportation/${route.slug}`,
      siteName: OPERATOR.businessName,
      type: 'article',
    },
  };
}

export default async function TransferDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const route = TRANSFER_ROUTES.find((r) => r.slug === slug);

  if (!route) {
    notFound();
  }

  return <><Breadcrumbs page="/transportation" detail={{ slug: route.slug, name: route.origin + ' to ' + route.destination }} /><TransferDetail route={route} /></>;
}
