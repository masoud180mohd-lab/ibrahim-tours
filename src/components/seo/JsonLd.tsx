import { SITE_URL, contentPages } from '@/lib/site';

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function Breadcrumbs({ page, detail }: {
  page: keyof typeof contentPages;
  detail?: { slug: string; name: string };
}) {
  const items = [{ path: '/', name: 'Home' }, { path: page, name: contentPages[page] }];
  if (detail) items.push({ path: page + '/' + detail.slug, name: detail.name });
  return <JsonLd data={{
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ path, name }, index) => ({
      '@type': 'ListItem', position: index + 1, name, item: new URL(path, SITE_URL).href,
    })),
  }} />;
}
