import { describeTourEstimate } from '@/lib/pricing';
import TourMedia, { CategoryIcon } from '@/components/tours/TourMedia';
import { INQUIRY_CHANNEL } from '@/lib/constants';
import Link from 'next/link';
import {
  Clock,
  MessageCircle,
  ArrowRight,
} from 'lucide-react';
import { Tour } from '@/lib/types';
import { formatPrice, getTourInquiryLink } from '@/lib/utils';

interface TourCardProps {
  tour: Tour;
}

export default function TourCard({ tour }: TourCardProps) {
  return (
    <article
      id={tour.slug}
      className="group bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 hover:border-sky-300 transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        <TourMedia tour={tour} sizes="(max-width: 768px) 100vw, 33vw">
          <div className="absolute top-3 left-3 z-20">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold border border-white/10 shadow-xs">
              <CategoryIcon category={tour.category} />
              <span>{tour.category}</span>
            </span>
          </div>

          <div className="absolute top-3 right-3 z-20">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-slate-900 text-[11px] font-bold shadow-xs">
              <Clock className="w-3 h-3 text-sky-600" />
              <span>{tour.duration}</span>
            </span>
          </div>
        </TourMedia>

        {/* Content Details */}
        <div className="p-5 sm:p-6 space-y-2.5">
          <h3 className="font-extrabold text-slate-900 text-lg leading-snug group-hover:text-sky-600 transition-colors">
            {tour.title}
          </h3>

          <p className="text-slate-600 text-xs sm:text-sm line-clamp-2 leading-relaxed">
            {tour.description || tour.tagline}
          </p>
        </div>
      </div>

      {/* Pricing & Dual Action CTAs */}
      <div className="p-5 sm:p-6 pt-0">
        <div className="pt-3 pb-4 border-t border-slate-100 flex items-baseline justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">
              Private tour
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-slate-900">
                {describeTourEstimate(tour.pricing, 2, 0).breakdown ?? 'Request a quote'}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {tour.startingPrice !== undefined && `From ${formatPrice(tour.startingPrice)}`}
              </span>
            </div>
          </div>

          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
            Pay on Arrival
          </span>
        </div>

        {/* TWO CTAs: [View Details] + [WhatsApp] */}
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/tours/${tour.slug}`}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold text-xs shadow-xs transition-colors text-center"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <a
            href={getTourInquiryLink(tour.title)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] py-2 px-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] active:bg-[#1caa50] text-white font-bold text-xs shadow-xs shadow-emerald-500/20 transition-colors text-center"
            aria-label={`Inquire about ${tour.title} via ${INQUIRY_CHANNEL}`}
          >
            <MessageCircle className="w-3.5 h-3.5 fill-current" />
            <span>{INQUIRY_CHANNEL}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
