"use client";

import { useEffect, useState } from "react";
import { useConfiguratorStore } from "@/lib/configuratorStore";

export default function useStoreHydrated() {
  const [hydrated, setHydrated] = useState(() => useConfiguratorStore.persist?.hasHydrated?.() ?? false);

  useEffect(() => {
    if (useConfiguratorStore.persist?.hasHydrated?.()) return;
    const unsub = useConfiguratorStore.persist?.onFinishHydration?.(() => setHydrated(true));
    return () => {
      if (typeof unsub === "function") unsub();
    };
  }, []);

  return hydrated;
}
