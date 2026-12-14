'use client';

import Link from 'next/link';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="mx-auto max-w-xl space-y-4 px-6 py-24">
    <h1 className="text-3xl font-bold">This page couldn’t load</h1>
    <button className="rounded-xl bg-sky-700 px-4 py-2 text-white" onClick={reset}>Try again</button>
    <Link className="ml-4 underline" href="/">Return home</Link>
  </section>;
}
