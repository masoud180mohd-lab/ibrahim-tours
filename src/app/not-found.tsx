import Link from 'next/link';

export default function NotFound() {
  return <section className="mx-auto max-w-xl px-6 py-24">
    <h1 className="mb-4 text-3xl font-bold">Page not found</h1>
    <p>This link may have changed. <Link className="underline" href="/tours">Browse Zanzibar tours</Link> or <Link className="underline" href="/transportation">find a transfer</Link>.</p>
  </section>;
}
