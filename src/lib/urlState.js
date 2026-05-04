import { AIRFLEX_PRODUCT } from "./airflexConfig";

export function configToQuery({ color, size, material, extras, currency, promoCode }) {
  const params = new URLSearchParams();
  params.set("product", AIRFLEX_PRODUCT.id);
  params.set("color", color);
  params.set("size", String(size));
  params.set("material", material);
  if (currency) params.set("cur", String(currency));
  if (promoCode) params.set("promo", String(promoCode));
  if (extras?.engraving) params.set("engraving", "1");
  if (extras?.gift) params.set("gift", "1");
  return params;
}

export function queryToConfig(searchParams) {
  if (!searchParams) return null;
  const color = searchParams.get("color");
  const size = searchParams.get("size");
  const material = searchParams.get("material");
  const currency = searchParams.get("cur");
  const promo = searchParams.get("promo");
  const engraving = searchParams.get("engraving");
  const gift = searchParams.get("gift");
  if (!color && !size && !material && !currency && !promo && !engraving && !gift) return null;
  return {
    color: color ?? undefined,
    size: size ?? undefined,
    material: material ?? undefined,
    currency: currency ?? undefined,
    promo: promo ?? undefined,
    engraving: engraving ?? undefined,
    gift: gift ?? undefined,
  };
}
