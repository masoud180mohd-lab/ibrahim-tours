import { Breadcrumbs } from '@/components/seo/JsonLd';
import type { Metadata } from 'next';
import ContactForm from '@/components/contact/ContactForm';
import Link from 'next/link';
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ChevronRight,
  Clock,
  Globe2,
} from 'lucide-react';
import { OPERATOR } from '@/lib/constants';
import { getInquiryLink } from '@/lib/utils';

export const metadata: Metadata = {
  alternates: { canonical: '/contact' },
  title: 'Contact Ibrahim',
  description: 'Contact your Zanzibar guide about pickup, tour dates and private transfers.',
};

export default function ContactPage() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <Breadcrumbs page="/contact" />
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
            <span className="text-sky-300 font-semibold">Contact Ibrahim</span>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold uppercase tracking-wider mb-4">
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span>Contact Ibrahim</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Get in Touch with Ibrahim
            </h1>

            <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              Have questions about tour itineraries, private boat charters, or airport pickups? Ibrahim is available 7 days a week to assist you in English, Swahili, or Italian.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 pb-24 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Details Column (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-7 border border-slate-200/80 shadow-md space-y-6">
              <div>
                <span className="text-xs font-bold text-sky-600 uppercase tracking-wider block">
                  Quick Reach
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  Direct Contact Channels
                </h2>
              </div>

              {/* Response Time Note */}
              <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-100 flex items-center gap-2.5 text-xs text-sky-900 font-medium">
                <Clock className="w-4 h-4 text-sky-600 shrink-0" />
                <span>We usually reply within a few hours.</span>
              </div>

              <ul className="space-y-4 text-sm">
                {/* WhatsApp Button Card */}
                {OPERATOR.whatsapp && (<li className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <MessageCircle className="w-5 h-5 fill-current" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 uppercase block">
                        Fastest: WhatsApp
                      </span>
                      <span className="font-bold text-slate-900 block">
                        +{OPERATOR.whatsapp}
                      </span>
                    </div>
                  </div>
                  <a
                    href={getInquiryLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold shadow-xs shrink-0 transition-colors"
                  >
                    Open WhatsApp
                  </a>
                </li>)}

                {/* Call Button Card */}
                {OPERATOR.phone && (<li className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 uppercase block">
                        Direct Phone Call
                      </span>
                      <span className="font-bold text-slate-900 block">
                        {OPERATOR.phone}
                      </span>
                    </div>
                  </div>
                  <a
                    href={`tel:${OPERATOR.phone}`}
                    className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-xs shrink-0 transition-colors"
                  >
                    Call Now
                  </a>
                </li>)}

                {/* Email Button Card */}
                <li className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 uppercase block">
                        Email Inquiry
                      </span>
                      <span className="font-bold text-slate-900 block text-xs break-all">
                        {OPERATOR.email}
                      </span>
                    </div>
                  </div>
                  <a
                    href={`mailto:${OPERATOR.email}`}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow-xs shrink-0 transition-colors"
                  >
                    Send Email
                  </a>
                </li>

                {/* Location */}
                <li className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase block">
                      Base Location
                    </span>
                    <span className="font-bold text-slate-900 block">
                      {OPERATOR.location}
                    </span>
                    <span className="text-xs text-slate-500 mt-0.5 block">
                      Available for hotel pickups across the entire island
                    </span>
                  </div>
                </li>
              </ul>

              <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-sky-600" />
                  <span>Languages: English, Swahili, Italian</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>Operating Hours: 07:00 AM – 10:00 PM EAT Daily</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form UI Only (7 cols) */}
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
