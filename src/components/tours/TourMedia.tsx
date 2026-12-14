import Image from 'next/image';
import type { ReactNode } from 'react';
import { Waves, Landmark, Trees, UtensilsCrossed, Palmtree, Layers } from 'lucide-react';
import type { Tour, TourCategory } from '@/lib/types';

const categoryIcons = {
  'Sea & Water': Waves,
  'City & Cultural': Landmark,
  'Nature & Wildlife': Trees,
  'Island Experiences': UtensilsCrossed,
  'Beach & Island': Palmtree,
  'Full Day Combos': Layers,
};

export function CategoryIcon({ category, className = 'size-4' }: { category: TourCategory; className?: string }) {
  const Icon = categoryIcons[category];
  return <Icon aria-hidden="true" className={className} />;
}

export default function TourMedia({ tour, sizes, detail = false, children }: {
  tour: Tour; sizes: string; detail?: boolean; children?: ReactNode;
}) {
  return (
    <div className={`relative grid place-items-center overflow-hidden bg-gradient-to-br from-sky-900 to-slate-950 text-amber-300 ${detail ? 'aspect-video rounded-3xl' : 'aspect-[16/10]'}`}>
      {tour.image
        ? <Image src={tour.image.src} alt={tour.image.alt} fill sizes={sizes} className="object-cover" />
        : <div aria-hidden="true" className="absolute inset-0 grid place-items-center bg-[radial-gradient(#38bdf830_1px,transparent_1px)] [background-size:14px_14px]">
            <span className="rounded-2xl border border-white/20 bg-white/10 p-4 shadow-md">
              <CategoryIcon category={tour.category} className={detail ? 'size-12' : 'size-6'} />
            </span>
          </div>}
      {children}
    </div>
  );
}
