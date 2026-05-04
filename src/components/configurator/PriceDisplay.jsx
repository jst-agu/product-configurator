"use client";

import { AIRFLEX_PRODUCT, EXTRAS, MATERIALS, formatMoney } from "@/lib/airflexConfig";

export default function PriceDisplay({ material, extras, promoCode, currency, estimate }) {
  const materialDelta = MATERIALS.find((m) => m.id === material)?.priceDelta ?? 0;
  const extrasItems = EXTRAS.filter((e) => extras?.[e.id]);
  const hasPromo = Boolean(estimate?.promoApplied && estimate?.discount);

  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">
            PRICE
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">
            {formatMoney(estimate.discountedSubtotal, currency)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Est. checkout {formatMoney(estimate.total, currency)} incl. shipping + tax.
          </p>
        </div>
        <div className="rounded-2xl bg-zinc-950 px-3 py-2 text-xs font-semibold text-white">
          Base {formatMoney(AIRFLEX_PRODUCT.basePrice, currency)}
        </div>
      </div>

      <div className="mt-4 space-y-2 text-sm">
        <Row label="Base sneaker" value={formatMoney(AIRFLEX_PRODUCT.basePrice, currency)} />
        <Row
          label="Material upgrade"
          value={materialDelta === 0 ? "Included" : `+${formatMoney(materialDelta, currency)}`}
          muted={materialDelta === 0}
        />
        {extrasItems.length ? (
          extrasItems.map((e) => (
            <Row key={e.id} label={e.name} value={`+${formatMoney(e.priceDelta, currency)}`} />
          ))
        ) : (
          <Row label="Extras" value="None" muted />
        )}

        {hasPromo ? (
          <Row
            label={`Promo (${String(promoCode || estimate.promoRule?.code).toUpperCase()})`}
            value={`-${formatMoney(estimate.discount, currency)}`}
          />
        ) : null}

        <div className="my-3 h-px bg-zinc-200" />

        <Row
          label="Subtotal"
          value={formatMoney(estimate.discountedSubtotal, currency)}
          strong
        />
        <Row
          label="Shipping"
          value={estimate.shipping === 0 ? "Free" : formatMoney(estimate.shipping, currency)}
          muted={estimate.shipping === 0}
        />
        <Row label="Estimated tax" value={formatMoney(estimate.tax, currency)} muted />
        <Row
          label="Estimated total"
          value={formatMoney(estimate.total, currency)}
          strong
        />
      </div>
    </div>
  );
}

function Row({ label, value, muted = false, strong = false }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className={`text-sm ${muted ? "text-zinc-500" : "text-zinc-700"}`}>{label}</p>
      <p
        className={`text-sm ${strong ? "font-semibold" : "font-medium"} ${muted ? "text-zinc-500" : "text-zinc-900"}`}
      >
        {value}
      </p>
    </div>
  );
}
