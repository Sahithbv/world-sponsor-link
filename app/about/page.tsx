import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About the Founder",
  description:
    "Meet B V Sahith, the founder and creator of World Sponsor Link, an international sponsorship marketplace.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "B V Sahith — Founder and Creator of World Sponsor Link",
    description: "Learn about the person behind World Sponsor Link and the idea behind the platform.",
    url: "https://world-sponsor-link.vercel.app/about",
    type: "profile",
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <nav className="border-b border-white/10 bg-black">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link href="/" className="font-bold tracking-tight">
            <span className="text-blue-500">W</span> World Sponsor Link
          </Link>
          <Link href="/" className="text-sm text-gray-300 transition hover:text-blue-400">Back to home</Link>
        </div>
      </nav>
      <article className="mx-auto max-w-3xl px-6 py-24 md:py-32">
        <p className="text-sm font-bold tracking-widest text-blue-500">THE PERSON BEHIND WSL</p>
        <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-6xl">About the Founder</h1>
        <section className="mt-12 rounded-3xl border border-blue-500/20 bg-white/[0.03] p-8 md:p-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">Founder &amp; Creator</p>
          <h2 className="mt-3 text-3xl font-bold">B V Sahith</h2>
          <p className="mt-6 leading-8 text-gray-300">
            B V Sahith is the founder and creator of World Sponsor Link (WSL),
            an international sponsorship marketplace designed to bring brands
            and sponsorship-seeking organizations, events, creators, and communities together.
          </p>
          <p className="mt-5 leading-8 text-gray-400">
            World Sponsor Link was created to make sponsorship discovery and
            partnership connections more accessible, helping both sides find
            relevant opportunities and connect directly.
          </p>
        </section>
        <div className="mt-12 border-t border-white/10 pt-8">
          <p className="text-sm text-gray-500">Built with the goal of making meaningful partnerships easier to find.</p>
          <Link href="/" className="mt-6 inline-flex rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500">
            Explore World Sponsor Link
          </Link>
        </div>
      </article>
      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-gray-600">
        © 2026 World Sponsor Link. Created by B V Sahith.
      </footer>
    </main>
  );
}
