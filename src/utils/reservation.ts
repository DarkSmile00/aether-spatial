export type HardwareFinishId = 'obsidian-carbon' | 'raw-titanium' | 'solar-amber';

export interface HardwareFinish {
  id: HardwareFinishId;
  name: string;
  code: string;
  tagline: string;
  surfaceTreatment: string;
  chassisMaterial: string;
  acousticGrille: string;
  weightGrams: number;
  priceUsd: number;
  shippingBatch: string;
  accentHex: string;
  glowRgba: string;
  shellPrimary: string;
  shellSecondary: string;
  bandMetalStart: string;
  bandMetalMid: string;
  bandMetalEnd: string;
  cushionColor: string;
  ringHighlight: string;
  swatchGradient: string;
}

export const UNIT_PRICE_USD = 349;

export const HARDWARE_FINISHES: Record<HardwareFinishId, HardwareFinish> = {
  'obsidian-carbon': {
    id: 'obsidian-carbon',
    name: 'Obsidian Carbon',
    code: 'AE-01 · PVD Black',
    tagline: 'Light-absorbing matte carbon vapor deposition over bead-blasted titanium.',
    surfaceTreatment: 'Diamond-Like Carbon (DLC) matte vapor coat, 2.4 µm hardness layer',
    chassisMaterial: 'CNC Grade 5 Titanium + Forged Carbon Acoustic Cups',
    acousticGrille: 'Micro-etched black stainless mesh with anodized gold trim ring',
    weightGrams: 284,
    priceUsd: UNIT_PRICE_USD,
    shippingBatch: 'Batch 01 — Ships Q2',
    accentHex: '#f59e0b',
    glowRgba: 'rgba(245, 158, 11, 0.24)',
    shellPrimary: '#17171b',
    shellSecondary: '#0c0c0f',
    bandMetalStart: '#27272a',
    bandMetalMid: '#52525b',
    bandMetalEnd: '#18181b',
    cushionColor: '#111114',
    ringHighlight: '#f59e0b',
    swatchGradient: 'linear-gradient(135deg, #27272a 0%, #09090b 65%, #f59e0b 100%)',
  },
  'raw-titanium': {
    id: 'raw-titanium',
    name: 'Raw Titanium',
    code: 'AE-02 · Grade 5 Ti',
    tagline: 'Uncoated aerospace Grade 5 titanium hand-brushed to a 14-micron directional grain.',
    surfaceTreatment: 'Directional 14-micron linear hand-brushed satin alloy, oleophobic seal',
    chassisMaterial: 'Solid Billet CNC Grade 5 Titanium (Ti-6Al-4V)',
    acousticGrille: 'Precision-milled silver titanium aperture with brushed chamfer',
    weightGrams: 289,
    priceUsd: UNIT_PRICE_USD,
    shippingBatch: 'Batch 01 — Ships Q2',
    accentHex: '#e4e4e7',
    glowRgba: 'rgba(228, 228, 231, 0.22)',
    shellPrimary: '#52525b',
    shellSecondary: '#27272a',
    bandMetalStart: '#a1a1aa',
    bandMetalMid: '#f4f4f5',
    bandMetalEnd: '#71717a',
    cushionColor: '#222227',
    ringHighlight: '#e4e4e7',
    swatchGradient: 'linear-gradient(135deg, #e4e4e7 0%, #71717a 55%, #27272a 100%)',
  },
  'solar-amber': {
    id: 'solar-amber',
    name: 'Solar Amber',
    code: 'AE-03 · Anodized Au',
    tagline: 'Warm anodized amber-gold titanium accents framing deep graphite acoustic chambers.',
    surfaceTreatment: 'Type III thermal-anodized warm amber gold over brushed satin titanium',
    chassisMaterial: 'Anodized Grade 5 Titanium + Brushed Amber Acoustic Rings',
    acousticGrille: 'PVD warm bronze acoustic weave with gold-chamfered wave core',
    weightGrams: 286,
    priceUsd: UNIT_PRICE_USD,
    shippingBatch: 'Founders Edition — Ships Q2',
    accentHex: '#fbbf24',
    glowRgba: 'rgba(251, 191, 36, 0.30)',
    shellPrimary: '#292014',
    shellSecondary: '#14100b',
    bandMetalStart: '#b45309',
    bandMetalMid: '#fbbf24',
    bandMetalEnd: '#78350f',
    cushionColor: '#191410',
    ringHighlight: '#fbbf24',
    swatchGradient: 'linear-gradient(135deg, #fbbf24 0%, #d97706 55%, #451a03 100%)',
  },
};

export const HARDWARE_FINISH_LIST: HardwareFinish[] = [
  HARDWARE_FINISHES['obsidian-carbon'],
  HARDWARE_FINISHES['raw-titanium'],
  HARDWARE_FINISHES['solar-amber'],
];

export interface ReservationFormInput {
  fullName: string;
  email: string;
  finishId: HardwareFinishId;
  quantity: number;
}

export interface ReservationValidationResult {
  valid: boolean;
  errors: {
    fullName?: string;
    email?: string;
    quantity?: string;
  };
}

export interface ConfirmedReservation {
  code: string;
  fullName: string;
  email: string;
  finishId: HardwareFinishId;
  finishName: string;
  quantity: number;
  totalUsd: number;
  createdAt: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateReservationForm(
  input: ReservationFormInput
): ReservationValidationResult {
  const errors: ReservationValidationResult['errors'] = {};
  const trimmedName = input.fullName.trim();
  const trimmedEmail = input.email.trim();

  if (trimmedName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 3) {
    errors.quantity = 'Quantity must be between 1 and 3 units per reservation.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function calculateReservationTotal(
  quantity: number,
  unitPrice: number = UNIT_PRICE_USD
): number {
  const clampedQty = Math.max(1, Math.min(3, Math.floor(quantity || 1)));
  return clampedQty * unitPrice;
}

export function generateReservationCode(
  email: string,
  finishId: HardwareFinishId
): string {
  const prefixMap: Record<HardwareFinishId, string> = {
    'obsidian-carbon': 'OB',
    'raw-titanium': 'TI',
    'solar-amber': 'SA',
  };
  const source = `${email.trim().toLowerCase()}::${finishId}`;
  let hash = 2166136261;
  for (let i = 0; i < source.length; i += 1) {
    hash ^= source.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const num = (Math.abs(hash) % 9000) + 1000;
  return `AET-${prefixMap[finishId]}-${num}`;
}
