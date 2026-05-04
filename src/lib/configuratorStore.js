import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { AIRFLEX_PRODUCT, COLOR_VARIANTS, EXTRAS, MATERIALS, SIZES, calculateCheckoutEstimate, calculateTotalPrice, clampToOptions } from "./airflexConfig";

const defaultState = {
  color: COLOR_VARIANTS[0].id,
  size: 42,
  material: "standard",
  extras: {
    engraving: false,
    gift: false,
  },
  currency: "USD",
  promoCode: "",
  designs: [],
  savedAt: null,
  undoStack: [],
  redoStack: [],
  analyticsEnabled: true,
  events: [],
};

export const useConfiguratorStore = create(
  persist(
    (set, get) => ({
      ...defaultState,
      setColor: (color) =>
        set((state) => {
          const nextColor = clampToOptions(color, COLOR_VARIANTS.map((c) => c.id), defaultState.color);
          if (nextColor === state.color) return {};
          return { ...pushHistory(state), color: nextColor };
        }),
      setSize: (size) =>
        set((state) => {
          const nextSize = clampToOptions(Number(size), SIZES, defaultState.size);
          if (nextSize === state.size) return {};
          return { ...pushHistory(state), size: nextSize };
        }),
      setMaterial: (material) =>
        set((state) => {
          const nextMaterial = clampToOptions(material, MATERIALS.map((m) => m.id), defaultState.material);
          if (nextMaterial === state.material) return {};
          return { ...pushHistory(state), material: nextMaterial };
        }),
      toggleExtra: (extraId) =>
        set((state) => ({
          ...pushHistory(state),
          extras: { ...state.extras, [extraId]: !state.extras?.[extraId] },
        })),
      setCurrency: (currency) =>
        set((state) => {
          const allowed = ["USD", "EUR", "GBP"];
          const nextCurrency = clampToOptions(currency, allowed, defaultState.currency);
          if (nextCurrency === state.currency) return {};
          return { ...pushHistory(state), currency: nextCurrency };
        }),
      setPromoCode: (promoCode) =>
        set((state) => {
          const nextPromoCode = String(promoCode ?? "");
          if (nextPromoCode === state.promoCode) return {};
          return { ...pushHistory(state), promoCode: nextPromoCode };
        }),
      clearPromoCode: () =>
        set((state) => {
          if (!state.promoCode) return {};
          return { ...pushHistory(state), promoCode: "" };
        }),
      reset: () =>
        set((state) => ({
          ...pushHistory(state),
          color: defaultState.color,
          size: defaultState.size,
          material: defaultState.material,
          extras: { ...defaultState.extras },
          promoCode: defaultState.promoCode,
        })),
      undo: () =>
        set((state) => {
          const undoStack = state.undoStack ?? [];
          if (!undoStack.length) return {};
          const previous = undoStack[undoStack.length - 1];
          const redoStack = [...(state.redoStack ?? []), snapshotFromState(state)].slice(-50);
          return {
            ...previous,
            extras: { ...previous.extras },
            undoStack: undoStack.slice(0, -1),
            redoStack,
          };
        }),
      redo: () =>
        set((state) => {
          const redoStack = state.redoStack ?? [];
          if (!redoStack.length) return {};
          const next = redoStack[redoStack.length - 1];
          const undoStack = [...(state.undoStack ?? []), snapshotFromState(state)].slice(-50);
          return {
            ...next,
            extras: { ...next.extras },
            undoStack,
            redoStack: redoStack.slice(0, -1),
          };
        }),
      setAnalyticsEnabled: (enabled) => set({ analyticsEnabled: Boolean(enabled) }),
      clearEvents: () => set({ events: [] }),
      track: (type, payload) =>
        set((state) => {
          if (!state.analyticsEnabled) return {};
          const next = [
            ...(state.events ?? []),
            {
              id: makeId(),
              type: String(type),
              ts: Date.now(),
              payload: payload ?? null,
            },
          ];
          return { events: next.slice(-200) };
        }),
      saveDesign: (name) =>
        set((state) => {
          const snapshot = snapshotFromState(state);
          const variant = COLOR_VARIANTS.find((c) => c.id === state.color) ?? COLOR_VARIANTS[0];
          const design = {
            id: makeId(),
            name: String(name ?? "").trim() || `Design ${state.designs.length + 1}`,
            createdAt: new Date().toISOString(),
            snapshot,
            preview: {
              imageUrl: variant.imageUrl || "",
              bgFrom: variant.bgFrom,
              bgTo: variant.bgTo,
            },
          };
          return { designs: [design, ...(state.designs ?? [])].slice(0, 24), savedAt: design.createdAt };
        }),
      deleteDesign: (designId) =>
        set((state) => ({
          designs: (state.designs ?? []).filter((d) => d.id !== designId),
        })),
      renameDesign: (designId, name) =>
        set((state) => ({
          designs: (state.designs ?? []).map((d) => (d.id === designId ? { ...d, name: String(name ?? "").trim() || d.name } : d)),
        })),
      duplicateDesign: (designId) =>
        set((state) => {
          const source = (state.designs ?? []).find((d) => d.id === designId);
          if (!source) return {};
          const copy = {
            ...source,
            id: makeId(),
            name: `${source.name} (Copy)`,
            createdAt: new Date().toISOString(),
            snapshot: { ...source.snapshot, extras: { ...source.snapshot.extras } },
          };
          return { designs: [copy, ...(state.designs ?? [])].slice(0, 24) };
        }),
      loadDesign: (designId) =>
        set((state) => {
          const design = (state.designs ?? []).find((d) => d.id === designId);
          if (!design) return {};
          return {
            ...pushHistory(state),
            ...design.snapshot,
            extras: { ...design.snapshot.extras },
          };
        }),
      saveNow: () => {
        const state = get();
        const payload = {
          productId: AIRFLEX_PRODUCT.id,
          color: state.color,
          size: state.size,
          material: state.material,
          extras: state.extras,
          currency: state.currency,
          promoCode: state.promoCode,
          totalPrice: calculateTotalPrice(state),
          savedAt: new Date().toISOString(),
        };
        localStorage.setItem("airflex:lastConfig", JSON.stringify(payload));
        set({ savedAt: payload.savedAt });
      },
      applyFromQuery: (params, options = {}) => {
        const next = {
          color: params.color ? clampToOptions(params.color, COLOR_VARIANTS.map((c) => c.id), defaultState.color) : undefined,
          size: params.size ? clampToOptions(Number(params.size), SIZES, defaultState.size) : undefined,
          material: params.material ? clampToOptions(params.material, MATERIALS.map((m) => m.id), defaultState.material) : undefined,
          currency: params.currency ? clampToOptions(params.currency, ["USD", "EUR", "GBP"], defaultState.currency) : undefined,
          promoCode: typeof params.promo === "string" ? params.promo : undefined,
          extras: {
            engraving: params.engraving === "1",
            gift: params.gift === "1",
          },
        };
        set((state) => ({
          ...(options.recordHistory ? pushHistory(state) : null),
          color: next.color ?? state.color,
          size: next.size ?? state.size,
          material: next.material ?? state.material,
          currency: next.currency ?? state.currency,
          promoCode: next.promoCode ?? state.promoCode,
          extras: { ...state.extras, ...next.extras },
        }));
      },
      getPriceBreakdown: () => {
        const state = get();
        const base = AIRFLEX_PRODUCT.basePrice;
        const materialDelta = MATERIALS.find((m) => m.id === state.material)?.priceDelta ?? 0;
        const extrasItems = EXTRAS.filter((e) => state.extras?.[e.id]);
        const extrasTotal = extrasItems.reduce((sum, e) => sum + e.priceDelta, 0);
        const subtotal = base + materialDelta + extrasTotal;
        const estimate = calculateCheckoutEstimate(state);
        return { base, materialDelta, extrasItems, extrasTotal, subtotal, estimate };
      },
    }),
    {
      name: "airflex:configurator",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        color: state.color,
        size: state.size,
        material: state.material,
        extras: state.extras,
        currency: state.currency,
        promoCode: state.promoCode,
        designs: state.designs,
      }),
      version: 1,
    }
  )
);

export function selectVariant(state) {
  return COLOR_VARIANTS.find((c) => c.id === state.color) ?? COLOR_VARIANTS[0];
}

export function selectTotal(state) {
  return calculateTotalPrice(state);
}

export function selectCheckoutEstimate(state) {
  return calculateCheckoutEstimate(state);
}

export function selectCurrency(state) {
  return state.currency;
}

export function selectPromoCode(state) {
  return state.promoCode;
}

export function selectCanUndo(state) {
  return Boolean(state.undoStack?.length);
}

export function selectCanRedo(state) {
  return Boolean(state.redoStack?.length);
}

export function selectDesigns(state) {
  return state.designs ?? [];
}

export function selectEvents(state) {
  return state.events ?? [];
}

function snapshotFromState(state) {
  return {
    color: state.color,
    size: state.size,
    material: state.material,
    extras: { ...state.extras },
    currency: state.currency,
    promoCode: state.promoCode,
  };
}

function pushHistory(state) {
  const undoStack = state.undoStack ?? [];
  const next = [...undoStack, snapshotFromState(state)].slice(-50);
  return { undoStack: next, redoStack: [] };
}

function makeId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}
