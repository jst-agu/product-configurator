export const AIRFLEX_PRODUCT = {
  id: "airflex-custom-sneaker",
  name: "AirFlex Custom Sneaker",
  basePrice: 80,
};

export const CURRENCIES = [
  { id: "USD", label: "USD", locale: "en-US", code: "USD", fxFromUSD: 1 },
  { id: "EUR", label: "EUR", locale: "de-DE", code: "EUR", fxFromUSD: 0.92 },
  { id: "GBP", label: "GBP", locale: "en-GB", code: "GBP", fxFromUSD: 0.79 },
];

export const PROMO_CODES = [
  { code: "AIRFLEX10", kind: "percent", value: 10, label: "10% off" },
  { code: "WELCOME5", kind: "fixed", value: 5, label: "$5 off" },
  { code: "FREESHIP", kind: "shipping", value: 100, label: "Free shipping" },
];

export const CHECKOUT_RULES = {
  taxRate: 0.0825,
  shippingFlat: 7,
  freeShippingOver: 110,
};

export const COLOR_VARIANTS = [
  {
    id: "black",
    name: "Obsidian",
    accent: "#0b0f17",
    bgFrom: "#0b0f17",
    bgTo: "#111827",
    imageUrl: "/sneakers/obsidian.png",
  },
  {
    id: "white",
    name: "Cloud",
    accent: "#e5e7eb",
    bgFrom: "#f8fafc",
    bgTo: "#eef2ff",
    imageUrl: "/sneakers/cloud.png",
  },
  {
    id: "red",
    name: "Crimson",
    accent: "#ef4444",
    bgFrom: "#2b0b0b",
    bgTo: "#1f2937",
    imageUrl: "/sneakers/crimson.png",
  },
];

export const SIZES = Array.from({ length: 8 }, (_, idx) => 38 + idx);

export const MATERIALS = [
  { id: "standard", name: "Standard", description: "Breathable knit with durable outsole.", priceDelta: 0 },
  { id: "premium", name: "Premium", description: "Upgraded suede + tighter weave finish.", priceDelta: 20 },
];

export const EXTRAS = [
  { id: "engraving", name: "Custom engraving", description: "Add a subtle heel monogram.", priceDelta: 10 },
  { id: "gift", name: "Gift packaging", description: "Premium box + tissue wrap.", priceDelta: 5 },
];

export function clampToOptions(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

export function normalizePromoCode(value) {
  return String(value ?? "").trim().toUpperCase();
}

export function getPromoRule(promoCode) {
  const normalized = normalizePromoCode(promoCode);
  return PROMO_CODES.find((p) => p.code === normalized) ?? null;
}

export function calculateSubtotal({ material, extras }) {
  const materialDelta = MATERIALS.find((m) => m.id === material)?.priceDelta ?? 0;
  const extrasDelta = EXTRAS.reduce((sum, extra) => sum + (extras?.[extra.id] ? extra.priceDelta : 0), 0);
  return AIRFLEX_PRODUCT.basePrice + materialDelta + extrasDelta;
}

export function calculateDiscount({ subtotal, promoCode }) {
  const rule = getPromoRule(promoCode);
  if (!rule) return 0;
  if (rule.kind === "fixed") return clampCurrency(Math.min(subtotal, rule.value));
  if (rule.kind === "percent") return clampCurrency((subtotal * rule.value) / 100);
  return 0;
}

export function calculateTotalPrice({ material, extras, promoCode }) {
  const subtotal = calculateSubtotal({ material, extras });
  const discount = calculateDiscount({ subtotal, promoCode });
  return clampCurrency(subtotal - discount);
}

export function calculateCheckoutEstimate({ material, extras, promoCode }) {
  const subtotal = calculateSubtotal({ material, extras });
  const discount = calculateDiscount({ subtotal, promoCode });
  const discountedSubtotal = clampCurrency(subtotal - discount);

  const promoRule = getPromoRule(promoCode);
  const freeShipPromo = promoRule?.kind === "shipping";
  const shipping =
    freeShipPromo || discountedSubtotal >= CHECKOUT_RULES.freeShippingOver
      ? 0
      : CHECKOUT_RULES.shippingFlat;

  const taxable = discountedSubtotal;
  const tax = clampCurrency(taxable * CHECKOUT_RULES.taxRate);
  const total = clampCurrency(discountedSubtotal + shipping + tax);

  return {
    subtotal,
    discount,
    discountedSubtotal,
    shipping,
    tax,
    total,
    promoApplied: Boolean(promoRule),
    promoRule,
  };
}

export function estimateLeadTimeDays({ material, extras }) {
  let min = 3;
  let max = 5;
  if (material === "premium") {
    min += 2;
    max += 2;
  }
  if (extras?.engraving) {
    min += 1;
    max += 1;
  }
  return { min, max };
}

export function formatMoney(amount, currencyId = "USD") {
  const currency = CURRENCIES.find((c) => c.id === currencyId) ?? CURRENCIES[0];
  const converted = clampCurrency(Number(amount || 0) * currency.fxFromUSD);
  return new Intl.NumberFormat(currency.locale, {
    style: "currency",
    currency: currency.code,
    maximumFractionDigits: 0,
  }).format(converted);
}

function clampCurrency(value) {
  return Math.max(0, Math.round(Number(value) * 100) / 100);
}
