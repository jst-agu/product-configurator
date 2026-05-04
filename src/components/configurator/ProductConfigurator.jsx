import { Suspense } from "react";
import ConfiguratorPanel from "./ConfiguratorPanel";
import ProductPreviewPane from "./ProductPreviewPane";

export default function ProductConfigurator() {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white shadow-[0_16px_60px_-40px_rgba(0,0,0,0.35)]">
      <div className="grid grid-cols-1 gap-0 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="border-b border-zinc-200 lg:border-b-0 lg:border-r">
          <div className="p-5 sm:p-8">
            <div className="lg:sticky lg:top-8 lg:self-start">
              <ProductPreviewPane />
            </div>
          </div>
        </div>
        <div className="p-5 sm:p-8">
          <Suspense
            fallback={
              <div className="space-y-4">
                <div className="h-6 w-40 rounded-lg bg-zinc-100" />
                <div className="h-4 w-64 rounded-lg bg-zinc-100" />
                <div className="h-48 rounded-3xl bg-zinc-100" />
              </div>
            }
          >
            <ConfiguratorPanel />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
