import { Breadcrumbs } from '@/components/seo/JsonLd';
import type { Metadata } from 'next';
import FaqAccordion from '@/components/faq/FaqAccordion';
import Link from 'next/link';
import { HelpCircle, MessageCircle, ChevronRight } from 'lucide-react';
import { INQUIRY_CHANNEL } from '@/lib/constants';
import { getInquiryLink } from '@/lib/utils';

export const metadata: Metadata = {
  alternates: { canonical: '/faq' },
  title: 'Frequently asked questions',
  description: 'Find answers about inquiries, payment and private pickups.',
};

export default function FAQPage() {
  const faqWhatsAppMsg =
    'Hello Ibrahim! I have a question about booking tours in Zanzibar that was not answered in the FAQ.';

  return (
    <div className="bg-slate-50 min-h-screen">
      <Breadcrumbs page="/faq" />
      {/* 1. Header Banner */}
      <section className="relative bg-gradient-to-b from-sky-950 via-slate-900 to-slate-900 text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <nav
            className="flex items-center gap-2 text-xs text-slate-400 mb-6"
            aria-label="Breadcrumb"
          >
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-sky-300 font-semibold">Frequently Asked Questions</span>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-200 text-xs font-bold uppercase tracking-wider mb-4">
              <HelpCircle className="w-4 h-4 text-sky-400" />
              <span>Everything You Need to Know</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Frequently Asked Questions
            </h1>

            <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              Find clear answers regarding payment terms, booking confirmations, airport pickups, and custom itineraries for your trip to Zanzibar.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 pb-24 space-y-12">
        {/* Accordion Card */}
        <FaqAccordion />

        {/* WhatsApp Help Banner */}
        <section className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 rounded-3xl p-8 sm:p-10 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left max-w-lg">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              Have a Specific Question?
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Ask Ibrahim directly
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm">
              We respond quickly to all custom inquiries, flight timings, and special requests.
            </p>
          </div>

          <a
            href={getInquiryLink(faqWhatsAppMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20ba59] active:bg-[#1caa50] text-white font-bold text-sm shadow-xl shadow-emerald-600/30 transition-all shrink-0 hover:scale-105 active:scale-95"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            <span>Contact us via {INQUIRY_CHANNEL}</span>
          </a>
        </section>
      </div>
    </div>
  );
}
