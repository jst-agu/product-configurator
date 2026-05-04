"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import Image from "next/image";
import QRCode from "qrcode";
import { EXTRAS, MATERIALS, formatMoney } from "@/lib/airflexConfig";
import Button from "@/components/ui/Button";
import { useEffect, useState } from "react";

export default function AddToCartModal({ open, onClose, summary }) {
  const currency = summary?.currency ?? "USD";
  const estimate = summary?.estimate;
  const leadTime = summary?.leadTime;
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrError, setQrError] = useState(false);
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  function handleClose() {
    setQrDataUrl("");
    setQrError(false);
    onClose();
  }

  useEffect(() => {
    if (!open) return;
    if (!shareUrl) return;
    QRCode.toDataURL(shareUrl, {
      margin: 1,
      width: 220,
      errorCorrectionLevel: "M",
      color: {
        dark: "#09090b",
        light: "#ffffff",
      },
    })
      .then((dataUrl) => {
        setQrError(false);
        setQrDataUrl(dataUrl);
      })
      .catch(() => {
        setQrError(true);
        setQrDataUrl("");
      });
  }, [open, shareUrl]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          aria-modal="true"
          role="dialog"
        >
          <motion.button
            type="button"
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={handleClose}
            aria-label="Close modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-[0_30px_120px_-60px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-6 py-5">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">
                  ADDED TO CART
                </p>
                <h3 className="mt-2 text-lg font-semibold text-zinc-950">
                  Your AirFlex configuration
                </h3>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-xl border border-zinc-200 bg-white p-2 text-zinc-700 hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 px-6 py-5">
              <div className="grid grid-cols-2 gap-3">
                <Card label="Color" value={summary.colorLabel} />
                <Card label="Size" value={`${summary.size} EU`} />
                <Card label="Material" value={materialLabel(summary.material)} />
                <Card
                  label="Est. total"
                  value={estimate ? formatMoney(estimate.total, currency) : formatMoney(summary.total, currency)}
                  strong
                />
              </div>

              {estimate ? (
                <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-4">
                  <p className="text-sm font-semibold text-zinc-950">Checkout estimate</p>
                  <div className="mt-2 space-y-1 text-sm text-zinc-700">
                    <Row label="Subtotal" value={formatMoney(estimate.discountedSubtotal, currency)} />
                    {estimate.discount ? (
                      <Row
                        label={`Promo (${String(estimate.promoRule?.code ?? summary.promoCode).toUpperCase()})`}
                        value={`-${formatMoney(estimate.discount, currency)}`}
                      />
                    ) : null}
                    <Row label="Shipping" value={estimate.shipping === 0 ? "Free" : formatMoney(estimate.shipping, currency)} />
                    <Row label="Tax" value={formatMoney(estimate.tax, currency)} />
                    <Row label="Total" value={formatMoney(estimate.total, currency)} strong />
                  </div>
                  {leadTime ? (
                    <p className="mt-3 text-xs text-zinc-500">
                      Estimated production + shipping: {leadTime.min}–{leadTime.max} business days.
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-4">
                <p className="text-sm font-semibold text-zinc-950">Extras</p>
                <div className="mt-2 space-y-1">
                  {extrasLabels(summary.extras).length ? (
                    extrasLabels(summary.extras, currency).map((text) => (
                      <p key={text} className="text-sm text-zinc-700">
                        {text}
                      </p>
                    ))
                  ) : (
                    <p className="text-sm text-zinc-600">No extras selected.</p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-zinc-950">Share to phone</p>
                    <p className="mt-1 text-xs text-zinc-500">Scan the QR code to open this exact build.</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center justify-center rounded-2xl border border-zinc-200 bg-white p-3">
                    {qrDataUrl ? (
                      <Image
                        src={qrDataUrl}
                        alt="QR code for this configuration link"
                        width={160}
                        height={160}
                        unoptimized
                        className="h-40 w-40"
                      />
                    ) : (
                      <div className="flex h-40 w-40 items-center justify-center rounded-xl bg-zinc-50 text-xs font-semibold text-zinc-600">
                        {qrError ? "QR unavailable" : "Generating…"}
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">LINK</p>
                    <p className="mt-2 line-clamp-2 break-all rounded-2xl bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
                      {shareUrl}
                    </p>
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                      <Button
                        variant="outline"
                        className="w-full sm:flex-1"
                        onClick={() => navigator.clipboard?.writeText(shareUrl)}
                        disabled={!shareUrl}
                      >
                        Copy link
                      </Button>
                      <Button
                        variant="secondary"
                        className="w-full sm:flex-1"
                        onClick={() => {
                          if (!qrDataUrl) return;
                          const a = document.createElement("a");
                          a.href = qrDataUrl;
                          a.download = "airflex-qr.png";
                          a.click();
                        }}
                        disabled={!qrDataUrl}
                      >
                        Download QR
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="primary" className="w-full sm:flex-1" onClick={handleClose}>
                  Continue shopping
                </Button>
                <Button
                  variant="outline"
                  className="w-full sm:flex-1"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    handleClose();
                  }}
                >
                  Copy share link
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function Card({ label, value, strong = false }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3">
      <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">{label}</p>
      <p className={`mt-1 text-sm ${strong ? "font-semibold text-zinc-950" : "font-medium text-zinc-700"}`}>
        {value}
      </p>
    </div>
  );
}

function materialLabel(materialId) {
  return MATERIALS.find((m) => m.id === materialId)?.name ?? "Standard";
}

function extrasLabels(extras, currency) {
  return EXTRAS.filter((e) => extras?.[e.id]).map((e) => `${e.name} (+${formatMoney(e.priceDelta, currency)})`);
}

function Row({ label, value, strong = false }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-sm text-zinc-600">{label}</p>
      <p className={`text-sm ${strong ? "font-semibold text-zinc-950" : "font-medium text-zinc-800"}`}>{value}</p>
    </div>
  );
}
