import type { TourPricingTier, TransferPricingTier, TransferRoute } from './types';

export const VEHICLE_LABELS = {
  van1to3: 'Van (1–3)',
  van4to6: 'Van (4–6)',
  miniBus7to12: 'Minibus (7–12)',
  bigBus13to25: 'Bus (13–25)',
} satisfies Record<keyof TransferPricingTier, string>;

export type VehicleTier = keyof TransferPricingTier;

export const VEHICLE_CAPACITIES: Record<VehicleTier, number> = {
  van1to3: 3,
  van4to6: 6,
  miniBus7to12: 12,
  bigBus13to25: 25,
};

function formatUsd(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

export function isVehicleTier(value: string | null | undefined): value is VehicleTier {
  return typeof value === 'string' && Object.hasOwn(VEHICLE_CAPACITIES, value);
}

export function vehicleForParty(count: number, requested?: VehicleTier): VehicleTier | null {
  if (!Number.isSafeInteger(count) || count < 1) return null;
  if (requested && count <= VEHICLE_CAPACITIES[requested]) return requested;
  for (const [tier, capacity] of Object.entries(VEHICLE_CAPACITIES)) {
    if (isVehicleTier(tier) && count <= capacity) return tier;
  }
  return null;
}

export function tourEstimate(pricing: TourPricingTier | undefined, adults: number, children: number) {
  if (!pricing || children !== 0 || !Number.isSafeInteger(adults)) return null;
  if (adults === 1) return pricing.single;
  if (adults === 2) return pricing.couple;
  if (adults >= 5 && adults <= 10) return pricing.group5to10 * adults;
  if (adults === 20 && pricing.group20 !== undefined) return pricing.group20 * adults;
  return null;
}

export interface TourEstimateDetails {
  amount: number | null;
  label: string;
  breakdown: string | null;
}

export function describeTourEstimate(
  pricing: TourPricingTier | undefined,
  adults: number,
  children: number
): TourEstimateDetails {
  const amount = tourEstimate(pricing, adults, children);
  if (amount === null || !pricing) {
    return { amount: null, label: 'Request a quote', breakdown: null };
  }
  if (adults === 1) {
    return {
      amount,
      label: formatUsd(amount),
      breakdown: `${formatUsd(amount)} total for 1 adult`,
    };
  }
  if (adults === 2) {
    return {
      amount,
      label: formatUsd(amount),
      breakdown: `${formatUsd(amount)} total for 2 adults`,
    };
  }
  if (adults >= 5 && adults <= 10) {
    return {
      amount,
      label: formatUsd(amount),
      breakdown: `${adults} × ${formatUsd(pricing.group5to10)} = ${formatUsd(amount)} total`,
    };
  }
  return {
    amount,
    label: formatUsd(amount),
    breakdown: `20 × ${formatUsd(pricing.group20!)} = ${formatUsd(amount)} total`,
  };
}

export interface TransferEstimateDetails {
  vehicle: VehicleTier | null;
  vehicleLabel: string;
  upgradedFrom: VehicleTier | null;
  amount: number | null;
  label: string;
  showDuration: boolean;
}

export function describeTransferEstimate(
  route: TransferRoute,
  passengers: number,
  standardRoute: boolean,
  requestedVehicle?: VehicleTier
): TransferEstimateDetails {
  const hasCount = Number.isSafeInteger(passengers) && passengers >= 1;
  const vehicle = hasCount
    ? vehicleForParty(passengers, requestedVehicle)
    : requestedVehicle ?? null;
  const upgradedFrom =
    vehicle && hasCount && requestedVehicle && passengers > VEHICLE_CAPACITIES[requestedVehicle]
      ? requestedVehicle
      : null;
  const vehicleLabel = vehicle ? VEHICLE_LABELS[vehicle] : 'Custom transfer';
  const amount = vehicle && standardRoute ? route.pricing[vehicle] : null;
  const label = amount === null ? 'Request a quote' : formatUsd(amount);
  const showDuration = standardRoute && vehicle !== null;

  return {
    vehicle,
    vehicleLabel,
    upgradedFrom,
    amount,
    label,
    showDuration,
  };
}
