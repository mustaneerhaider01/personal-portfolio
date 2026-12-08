import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="grain grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="eyebrow text-ember">404</p>
        <h1 className="mt-4 text-5xl font-semibold @container sm:text-7xl">Nothing here.</h1>
        <p className="mx-auto mt-4 max-w-md text-mist">The page you&apos;re looking for moved or never existed.</p>
        <Link href="/" className="btn-primary mt-8">
          Back home
        </Link>
      </div>
    </main>
  );
}
