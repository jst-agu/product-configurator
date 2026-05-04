"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { AIRFLEX_PRODUCT, COLOR_VARIANTS, CURRENCIES, calculateCheckoutEstimate, estimateLeadTimeDays, formatMoney, getPromoRule } from "@/lib/airflexConfig";
import { configToQuery, queryToConfig } from "@/lib/urlState";
import {
  selectCanRedo,
  selectCanUndo,
  selectCurrency,
  selectDesigns,
  selectEvents,
  selectPromoCode,
  selectTotal,
  selectVariant,
  useConfiguratorStore,
} from "@/lib/configuratorStore";
import Button from "@/components/ui/Button";
import AddToCartModal from "./AddToCartModal";
import ColorSelector from "./ColorSelector";
import ExtrasSelector from "./ExtrasSelector";
import MaterialSelector from "./MaterialSelector";
import PriceDisplay from "./PriceDisplay";
import SizeSelector from "./SizeSelector";
import useStoreHydrated from "./useStoreHydrated";

export default function ConfiguratorPanel() {
  const searchParams = useSearchParams();
  const hydrated = useStoreHydrated();
  const [modalOpen, setModalOpen] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizSessionId, setQuizSessionId] = useState(0);
  const [savedToast, setSavedToast] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
  const [confettiBurstId, setConfettiBurstId] = useState(0);
  const hasAppliedQueryRef = useRef(false);
  const lastUrlRef = useRef("");
  const reduceMotion = useReducedMotion();

  const color = useConfiguratorStore((s) => s.color);
  const size = useConfiguratorStore((s) => s.size);
  const material = useConfiguratorStore((s) => s.material);
  const extras = useConfiguratorStore((s) => s.extras);
  const currency = useConfiguratorStore(selectCurrency);
  const promoCode = useConfiguratorStore(selectPromoCode);
  const canUndo = useConfiguratorStore(selectCanUndo);
  const canRedo = useConfiguratorStore(selectCanRedo);
  const designs = useConfiguratorStore(selectDesigns);
  const events = useConfiguratorStore(selectEvents);
  const analyticsEnabled = useConfiguratorStore((s) => s.analyticsEnabled);
  const setColor = useConfiguratorStore((s) => s.setColor);
  const setSize = useConfiguratorStore((s) => s.setSize);
  const setMaterial = useConfiguratorStore((s) => s.setMaterial);
  const toggleExtra = useConfiguratorStore((s) => s.toggleExtra);
  const setCurrency = useConfiguratorStore((s) => s.setCurrency);
  const setPromoCode = useConfiguratorStore((s) => s.setPromoCode);
  const clearPromoCode = useConfiguratorStore((s) => s.clearPromoCode);
  const reset = useConfiguratorStore((s) => s.reset);
  const undo = useConfiguratorStore((s) => s.undo);
  const redo = useConfiguratorStore((s) => s.redo);
  const saveNow = useConfiguratorStore((s) => s.saveNow);
  const saveDesign = useConfiguratorStore((s) => s.saveDesign);
  const loadDesign = useConfiguratorStore((s) => s.loadDesign);
  const deleteDesign = useConfiguratorStore((s) => s.deleteDesign);
  const duplicateDesign = useConfiguratorStore((s) => s.duplicateDesign);
  const renameDesign = useConfiguratorStore((s) => s.renameDesign);
  const applyFromQuery = useConfiguratorStore((s) => s.applyFromQuery);
  const setAnalyticsEnabled = useConfiguratorStore((s) => s.setAnalyticsEnabled);
  const clearEvents = useConfiguratorStore((s) => s.clearEvents);
  const track = useConfiguratorStore((s) => s.track);

  const total = useConfiguratorStore(selectTotal);
  const variant = useConfiguratorStore(selectVariant);
  const estimate = useMemo(
    () => calculateCheckoutEstimate({ material, extras, promoCode }),
    [material, extras, promoCode]
  );
  const promoRule = useMemo(() => getPromoRule(promoCode), [promoCode]);
  const leadTime = useMemo(() => estimateLeadTimeDays({ material, extras }), [material, extras]);
  const stock = useMemo(() => stockCount({ color, size, material }), [color, size, material]);
  const inStock = stock > 0;

  useEffect(() => {
    if (!hydrated) return;
    if (hasAppliedQueryRef.current) return;
    const parsed = queryToConfig(searchParams);
    if (parsed) applyFromQuery(parsed, { recordHistory: false });
    hasAppliedQueryRef.current = true;
  }, [hydrated, searchParams, applyFromQuery]);

  useEffect(() => {
    if (!hydrated) return;
    const params = configToQuery({ color, size, material, extras, currency, promoCode });
    const nextUrl = `/?${params.toString()}`;
    if (lastUrlRef.current === nextUrl) return;
    const timeout = window.setTimeout(() => {
      lastUrlRef.current = nextUrl;
      window.history.replaceState(null, "", nextUrl);
    }, 120);
    return () => window.clearTimeout(timeout);
  }, [hydrated, color, size, material, extras, currency, promoCode]);

  const summary = useMemo(() => {
    const colorLabel = COLOR_VARIANTS.find((c) => c.id === color)?.name ?? variant.name;
    return { product: AIRFLEX_PRODUCT.name, colorLabel, size, material, extras, total, currency, promoCode, estimate, leadTime };
  }, [color, variant.name, size, material, extras, total, currency, promoCode, estimate, leadTime]);

  return (
    <>
      <div className="flex h-full flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">
              CONFIGURE
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-zinc-950">
              Make it yours
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Select your size, dial in the material, and add finishing touches.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white px-3 py-2 shadow-sm">
            <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">
              PRODUCT
            </p>
            <p className="mt-1 text-sm font-semibold text-zinc-950">
              AirFlex
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          className="h-10"
          onClick={() => {
            setQuizSessionId((v) => v + 1);
            setQuizOpen(true);
          }}
        >
          Style quiz
        </Button>

        <div className="space-y-7">
          <ColorSelector
            value={color}
            onChange={(next) => {
              setColor(next);
              track("color_change", { color: next });
            }}
          />
          <SizeSelector
            value={size}
            onChange={(next) => {
              setSize(next);
              track("size_change", { size: next });
            }}
          />
          <MaterialSelector
            value={material}
            currency={currency}
            onChange={(next) => {
              setMaterial(next);
              track("material_change", { material: next });
            }}
          />
          <ExtrasSelector
            value={extras}
            currency={currency}
            onToggle={(id) => {
              toggleExtra(id);
              track("extra_toggle", { extraId: id });
            }}
          />
        </div>

        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">CHECKOUT</p>
              <p className="mt-2 text-sm font-semibold text-zinc-950">Currency & promo</p>
              <p className="mt-1 text-xs text-zinc-500">
                Shareable link includes your currency + promo code.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 py-2">
                <span className="text-xs font-semibold text-zinc-700">Currency</span>
                <select
                  value={currency}
                  onChange={(e) => {
                    setCurrency(e.target.value);
                    track("currency_change", { currency: e.target.value });
                  }}
                  className="bg-transparent text-sm font-semibold text-zinc-950 outline-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 py-2">
                <span className="text-xs font-semibold text-zinc-700">Promo</span>
                <input
                  value={promoCode}
                  onChange={(e) => {
                    setPromoCode(e.target.value);
                  }}
                  placeholder="AIRFLEX10"
                  className="w-28 bg-transparent text-sm font-semibold text-zinc-950 placeholder:text-zinc-400 outline-none"
                />
                <button
                  type="button"
                  className="text-xs font-semibold text-zinc-700 hover:text-zinc-950"
                  onClick={() => {
                    clearPromoCode();
                    track("promo_clear", {});
                  }}
                >
                  Clear
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${inStock ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
              {inStock ? `In stock (${stock} left)` : "Out of stock"}
            </span>
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700">
              Lead time {leadTime.min}–{leadTime.max} days
            </span>
            {promoCode ? (
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${promoRule ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                {promoRule ? `Promo applied: ${promoRule.code}` : "Promo not recognized"}
              </span>
            ) : null}
          </div>
        </div>

        <PriceDisplay material={material} extras={extras} promoCode={promoCode} currency={currency} estimate={estimate} />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Button
            variant="outline"
            onClick={() => {
              reset();
              setSavedToast(false);
              track("reset", {});
            }}
          >
            Reset configuration
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              saveNow();
              setSavedToast(true);
              window.setTimeout(() => setSavedToast(false), 2000);
              track("save_last", {});
            }}
          >
            Save configuration
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="ghost"
            disabled={!canUndo}
            onClick={() => {
              undo();
              track("undo", {});
            }}
          >
            Undo
          </Button>
          <Button
            variant="ghost"
            disabled={!canRedo}
            onClick={() => {
              redo();
              track("redo", {});
            }}
          >
            Redo
          </Button>
        </div>

        <Button
          variant="primary"
          className="h-12"
          disabled={!inStock}
          onClick={() => {
            tryHaptic();
            if (!reduceMotion) {
              const nextBurst = Date.now();
              setConfettiBurstId(nextBurst);
              window.setTimeout(() => {
                setConfettiBurstId((current) => (current === nextBurst ? 0 : current));
              }, 1100);
            }
            setModalOpen(true);
            track("add_to_cart_open", { inStock });
          }}
        >
          Add to cart
        </Button>

        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">MY DESIGNS</p>
              <p className="mt-2 text-sm font-semibold text-zinc-950">Save, duplicate, compare</p>
              <p className="mt-1 text-xs text-zinc-500">Stored locally in your browser.</p>
            </div>
            <Button
              variant="secondary"
              onClick={() => {
                saveDesign();
                setSavedToast(true);
                window.setTimeout(() => setSavedToast(false), 2000);
                track("design_save", {});
              }}
            >
              Save as design
            </Button>
          </div>

          {designs.length ? (
            <>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {designs.map((d) => {
                  const selected = compareIds.includes(d.id);
                  const canSelect = selected || compareIds.length < 2;
                  return (
                    <div key={d.id} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                      <div
                        className="relative h-20 w-full"
                        style={{
                          background: `linear-gradient(135deg, ${d.preview?.bgFrom || "#0b0f17"}, ${d.preview?.bgTo || "#111827"})`,
                        }}
                      >
                        {d.preview?.imageUrl ? (
                          <Image
                            src={d.preview.imageUrl}
                            alt={d.name}
                            fill
                            sizes="(min-width: 640px) 50vw, 100vw"
                            className="object-contain p-2"
                            draggable={false}
                          />
                        ) : null}
                      </div>
                      <div className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-zinc-950">{d.name}</p>
                            <p className="mt-0.5 text-xs text-zinc-500">
                              {new Date(d.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <button
                            type="button"
                            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                              selected ? "border-zinc-950 bg-zinc-950 text-white" : "border-zinc-200 bg-white text-zinc-700"
                            } ${!canSelect ? "opacity-50 pointer-events-none" : ""}`}
                            onClick={() => {
                              setCompareIds((prev) => {
                                if (prev.includes(d.id)) return prev.filter((id) => id !== d.id);
                                return [...prev, d.id].slice(0, 2);
                              });
                            }}
                          >
                            Compare
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="primary"
                            className="h-9 px-3 text-xs"
                            onClick={() => {
                              loadDesign(d.id);
                              track("design_load", { designId: d.id });
                            }}
                          >
                            Load
                          </Button>
                          <Button
                            variant="outline"
                            className="h-9 px-3 text-xs"
                            onClick={() => {
                              duplicateDesign(d.id);
                              track("design_duplicate", { designId: d.id });
                            }}
                          >
                            Duplicate
                          </Button>
                          <Button
                            variant="outline"
                            className="h-9 px-3 text-xs"
                            onClick={() => {
                              const next = window.prompt("Rename design", d.name);
                              if (next) renameDesign(d.id, next);
                              track("design_rename", { designId: d.id });
                            }}
                          >
                            Rename
                          </Button>
                          <Button
                            variant="ghost"
                            className="h-9 px-3 text-xs text-rose-700 hover:bg-rose-50"
                            onClick={() => {
                              deleteDesign(d.id);
                              setCompareIds((prev) => prev.filter((id) => id !== d.id));
                              track("design_delete", { designId: d.id });
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-zinc-500">
                  Select two designs to compare.
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="h-9 px-3 text-xs"
                    disabled={compareIds.length !== 2}
                    onClick={() => {
                      setCompareOpen(true);
                      track("compare_open", { ids: compareIds });
                    }}
                  >
                    Compare selected
                  </Button>
                  <Button
                    variant="ghost"
                    className="h-9 px-3 text-xs"
                    onClick={() => setCompareIds([])}
                  >
                    Clear selection
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <p className="mt-4 text-sm text-zinc-600">No saved designs yet.</p>
          )}
        </div>

        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">ANALYTICS</p>
              <p className="mt-2 text-sm font-semibold text-zinc-950">Interaction events</p>
              <p className="mt-1 text-xs text-zinc-500">
                Useful for client demos and funnel insights.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 py-2">
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                />
                <span className="text-xs font-semibold text-zinc-700">Enabled</span>
              </label>
              <Button
                variant="outline"
                className="h-9 px-3 text-xs"
                onClick={() => setAnalyticsOpen(true)}
              >
                View ({events.length})
              </Button>
            </div>
          </div>
        </div>

        <p className="text-xs leading-5 text-zinc-500">
          Tip: Share your build by copying the page URL. Your selections are also
          saved locally for next time.
        </p>
      </div>

      <AnimatePresence>
        {savedToast ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-5 right-5 z-50 rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-lg"
          >
            <p className="text-sm font-semibold text-zinc-950">Saved</p>
            <p className="mt-0.5 text-xs text-zinc-600">
              Configuration stored in localStorage.
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <ConfettiBurst
        burstId={confettiBurstId}
        accent={variant.accent}
        bgFrom={variant.bgFrom}
        bgTo={variant.bgTo}
      />

      <AddToCartModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        summary={summary}
      />

      <AnalyticsModal
        open={analyticsOpen}
        onClose={() => setAnalyticsOpen(false)}
        events={events}
        onClear={() => clearEvents()}
      />

      <CompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        designs={designs.filter((d) => compareIds.includes(d.id))}
        currency={currency}
      />

      <StyleQuizModal
        key={quizSessionId}
        open={quizOpen}
        onClose={() => setQuizOpen(false)}
        onApply={(preset) => {
          setColor(preset.color);
          setMaterial(preset.material);
          if (preset.size) setSize(preset.size);
          if (preset.extras) {
            Object.entries(preset.extras).forEach(([id, enabled]) => {
              const current = extras?.[id];
              if (Boolean(current) !== Boolean(enabled)) toggleExtra(id);
            });
          }
          setPromoCode(preset.promoCode ?? promoCode);
          track("quiz_apply", preset);
          setQuizOpen(false);
        }}
      />
    </>
  );
}

function AnalyticsModal({ open, onClose, events, onClear }) {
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
            onClick={onClose}
            aria-label="Close analytics"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-[0_30px_120px_-60px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-6 py-5">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">ANALYTICS</p>
                <h3 className="mt-2 text-lg font-semibold text-zinc-950">Recent events</h3>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" className="h-9 px-3 text-xs" onClick={onClear}>
                  Clear
                </Button>
                <Button variant="primary" className="h-9 px-3 text-xs" onClick={onClose}>
                  Close
                </Button>
              </div>
            </div>
            <div className="max-h-[60vh] overflow-auto px-6 py-5">
              {events.length ? (
                <div className="space-y-2">
                  {events
                    .slice()
                    .reverse()
                    .slice(0, 60)
                    .map((e) => (
                      <div key={e.id} className="rounded-2xl border border-zinc-200 bg-white px-4 py-3">
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-sm font-semibold text-zinc-950">{e.type}</p>
                          <p className="text-xs font-medium text-zinc-500">{new Date(e.ts).toLocaleTimeString()}</p>
                        </div>
                        {e.payload ? (
                          <pre className="mt-2 overflow-auto rounded-xl bg-zinc-50 p-3 text-xs text-zinc-700">
                            {JSON.stringify(e.payload, null, 2)}
                          </pre>
                        ) : null}
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-sm text-zinc-600">No events recorded yet.</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function CompareModal({ open, onClose, designs, currency }) {
  const a = designs?.[0] ?? null;
  const b = designs?.[1] ?? null;
  const canCompare = Boolean(a && b);

  const aEstimate = a ? estimateFromSnapshot(a.snapshot) : null;
  const bEstimate = b ? estimateFromSnapshot(b.snapshot) : null;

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
            onClick={onClose}
            aria-label="Close compare"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-[0_30px_120px_-60px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-6 py-5">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">COMPARE</p>
                <h3 className="mt-2 text-lg font-semibold text-zinc-950">Design comparison</h3>
              </div>
              <Button variant="primary" className="h-9 px-3 text-xs" onClick={onClose}>
                Close
              </Button>
            </div>

            <div className="px-6 py-5">
              {!canCompare ? (
                <p className="text-sm text-zinc-600">Select exactly two designs to compare.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <CompareCard design={a} estimate={aEstimate} currency={currency} />
                  <CompareCard design={b} estimate={bEstimate} currency={currency} />
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function CompareCard({ design, estimate, currency }) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-5">
      <p className="text-sm font-semibold text-zinc-950">{design.name}</p>
      <p className="mt-1 text-xs text-zinc-500">{new Date(design.createdAt).toLocaleString()}</p>

      <div className="mt-4 space-y-2 text-sm">
        <CompareRow label="Color" value={design.snapshot.color} />
        <CompareRow label="Size" value={`${design.snapshot.size} EU`} />
        <CompareRow label="Material" value={design.snapshot.material} />
        <CompareRow label="Promo" value={design.snapshot.promoCode ? String(design.snapshot.promoCode).toUpperCase() : "None"} />
        <CompareRow label="Subtotal" value={estimate ? estimate.money.discountedSubtotal : "—"} strong />
        <CompareRow label="Shipping" value={estimate ? estimate.money.shipping : "—"} muted />
        <CompareRow label="Tax" value={estimate ? estimate.money.tax : "—"} muted />
        <CompareRow label="Total" value={estimate ? estimate.money.total : "—"} strong />
      </div>
    </div>
  );
}

function CompareRow({ label, value, strong = false, muted = false }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className={`text-sm ${muted ? "text-zinc-500" : "text-zinc-700"}`}>{label}</p>
      <p className={`text-sm ${strong ? "font-semibold text-zinc-950" : "font-medium text-zinc-900"}`}>{value}</p>
    </div>
  );
}

function estimateFromSnapshot(snapshot) {
  const estimate = calculateCheckoutEstimate(snapshot);
  return {
    estimate,
    money: {
      discountedSubtotal: formatMoney(estimate.discountedSubtotal, snapshot.currency),
      shipping: estimate.shipping === 0 ? "Free" : formatMoney(estimate.shipping, snapshot.currency),
      tax: formatMoney(estimate.tax, snapshot.currency),
      total: formatMoney(estimate.total, snapshot.currency),
    },
  };
}

function stockCount({ color, size, material }) {
  const seed = `${color}|${size}|${material}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  const roll = hash % 13;
  return roll === 0 ? 0 : roll;
}

function ConfettiBurst({ burstId, accent, bgFrom, bgTo }) {
  const particles = useMemo(() => {
    if (!burstId) return [];
    const rand = lcg(burstId);
    const palette = [accent, bgFrom, bgTo, "#ffffff", "#0b0f17", "#eab308"];
    const count = 30;
    const centerX = 52 + (rand() - 0.5) * 10;
    const centerY = 40 + (rand() - 0.5) * 8;
    return Array.from({ length: count }, (_, idx) => {
      const angle = rand() * Math.PI * 2;
      const speed = 120 + rand() * 220;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed + 140;
      const w = 6 + rand() * 8;
      const h = 8 + rand() * 12;
      const rotate = rand() * 240 - 120;
      const duration = 0.85 + rand() * 0.35;
      const delay = rand() * 0.05;
      const color = palette[Math.floor(rand() * palette.length)];
      const borderRadius = rand() > 0.65 ? 999 : 4;
      return {
        id: `${burstId}-${idx}`,
        left: `${centerX + (rand() - 0.5) * 6}%`,
        top: `${centerY + (rand() - 0.5) * 4}%`,
        w,
        h,
        vx,
        vy,
        rotate,
        duration,
        delay,
        color,
        borderRadius,
      };
    });
  }, [burstId, accent, bgFrom, bgTo]);

  return (
    <AnimatePresence>
      {burstId ? (
        <motion.div
          key={burstId}
          className="pointer-events-none fixed inset-0 z-[60]"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute left-1/2 top-[42%] h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 0.14, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 62%)",
              filter: "blur(1px)",
              mixBlendMode: "overlay",
            }}
          />

          {particles.map((p) => (
            <motion.span
              key={p.id}
              className="absolute"
              style={{
                left: p.left,
                top: p.top,
                width: p.w,
                height: p.h,
                backgroundColor: p.color,
                borderRadius: p.borderRadius,
                boxShadow: "0 10px 24px rgba(0,0,0,0.08)",
              }}
              initial={{ x: 0, y: 0, opacity: 1, rotate: p.rotate, scale: 1 }}
              animate={{ x: p.vx, y: p.vy, opacity: 0, rotate: p.rotate + 260, scale: 0.85 }}
              transition={{ duration: p.duration, delay: p.delay, ease: [0.16, 1, 0.3, 1] }}
            />
          ))}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function tryHaptic() {
  if (typeof navigator === "undefined") return;
  if (!("vibrate" in navigator)) return;
  try {
    navigator.vibrate([12, 10, 18]);
  } catch {
    return;
  }
}

function lcg(seed) {
  let state = (Number(seed) >>> 0) || 1;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function StyleQuizModal({ open, onClose, onApply }) {
  const [step, setStep] = useState(0);
  const [vibe, setVibe] = useState("minimal");
  const [useCase, setUseCase] = useState("everyday");
  const [boldness, setBoldness] = useState("subtle");

  const preset = useMemo(() => {
    const wantsPremium = useCase === "gift" || boldness === "bold";
    const color =
      vibe === "sport"
        ? boldness === "bold"
          ? "red"
          : "white"
        : vibe === "street"
          ? boldness === "bold"
            ? "red"
            : "black"
          : boldness === "bold"
            ? "white"
            : "black";

    const extras = {
      gift: useCase === "gift",
      engraving: useCase === "gift" || vibe === "street",
    };

    return {
      color,
      material: wantsPremium ? "premium" : "standard",
      extras,
      promoCode: useCase === "gift" ? "FREESHIP" : "",
    };
  }, [vibe, useCase, boldness]);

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
            onClick={onClose}
            aria-label="Close quiz"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-[0_30px_120px_-60px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-6 py-5">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">STYLE QUIZ</p>
                <h3 className="mt-2 text-lg font-semibold text-zinc-950">Build a recommended pair</h3>
                <p className="mt-1 text-sm text-zinc-600">3 quick picks. We’ll auto-configure your build.</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20"
              >
                Close
              </button>
            </div>

            <div className="space-y-5 px-6 py-5">
              {step === 0 ? (
                <QuizGroup
                  title="Pick a vibe"
                  value={vibe}
                  onChange={setVibe}
                  options={[
                    { id: "minimal", label: "Minimal" },
                    { id: "sport", label: "Sport" },
                    { id: "street", label: "Street" },
                  ]}
                />
              ) : null}

              {step === 1 ? (
                <QuizGroup
                  title="Where will you wear them?"
                  value={useCase}
                  onChange={setUseCase}
                  options={[
                    { id: "everyday", label: "Everyday" },
                    { id: "performance", label: "Performance" },
                    { id: "gift", label: "Gift" },
                  ]}
                />
              ) : null}

              {step === 2 ? (
                <QuizGroup
                  title="How bold?"
                  value={boldness}
                  onChange={setBoldness}
                  options={[
                    { id: "subtle", label: "Subtle" },
                    { id: "bold", label: "Bold" },
                  ]}
                />
              ) : null}

              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-4">
                <p className="text-sm font-semibold text-zinc-950">Recommended</p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-sm text-zinc-700">
                  <p>Color</p>
                  <p className="font-semibold text-zinc-950">{preset.color}</p>
                  <p>Material</p>
                  <p className="font-semibold text-zinc-950">{preset.material}</p>
                  <p>Extras</p>
                  <p className="font-semibold text-zinc-950">
                    {Object.entries(preset.extras)
                      .filter(([, v]) => v)
                      .map(([k]) => k)
                      .join(", ") || "none"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  className="w-full sm:flex-1"
                  disabled={step === 0}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                >
                  Back
                </Button>
                {step < 2 ? (
                  <Button
                    variant="primary"
                    className="w-full sm:flex-1"
                    onClick={() => setStep((s) => Math.min(2, s + 1))}
                  >
                    Next
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    className="w-full sm:flex-1"
                    onClick={() => onApply(preset)}
                  >
                    Apply build
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function QuizGroup({ title, value, onChange, options }) {
  return (
    <div>
      <p className="text-sm font-semibold text-zinc-950">{title}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => {
          const selected = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => onChange(o.id)}
              className={`rounded-2xl border px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/20 ${
                selected
                  ? "border-zinc-950 bg-zinc-950 text-white"
                  : "border-zinc-200 bg-white text-zinc-950 hover:bg-zinc-50"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
