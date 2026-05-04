import ProductConfigurator from "@/components/configurator/ProductConfigurator";

export default function Home() {
  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-14">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-zinc-500">
              AIRFLEX STUDIO
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              AirFlex Custom Sneaker
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
              Build your pair with a premium finish, refined materials, and
              thoughtful extras. Changes update instantly.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-xs font-medium text-zinc-500">Free shipping</p>
            <p className="text-sm font-semibold text-zinc-950">
              Ships in 3–5 business days
            </p>
          </div>
        </div>

        <ProductConfigurator />
      </div>
    </main>
  );
}
