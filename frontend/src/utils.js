// charge = Rs 50 + Rs 20 * weightKg, x1.5 for express, rounded to nearest rupee
export function calculateCharge(weightKg, serviceType) {
  const w = Number(weightKg);
  if (!weightKg || Number.isNaN(w) || w <= 0) return null;
  const base = 50 + 20 * w;
  return Math.round(serviceType === 'express' ? base * 1.5 : base);
}

export const STATUSES = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];
