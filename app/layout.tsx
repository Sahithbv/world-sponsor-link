import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import DashboardThemeSync from "../components/dashboard-theme-sync";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://world-sponsor-link.vercel.app"),
  title: {
    default: "World Sponsor Link | Where Brands Meet Opportunities",
    template: "%s | World Sponsor Link",
  },
  description:
    "World Sponsor Link connects brands with sponsorship opportunities from colleges, events, organizations, creators, sports teams, startups, NGOs, and communities.",
  keywords: [
    "World Sponsor Link",
    "WSL",
    "sponsorship",
    "sponsorship opportunities",
    "brand sponsorship",
    "event sponsorship",
    "college sponsorship",
    "sponsorship marketplace",
    "B V Sahith",
    "creator of World Sponsor Link",
  ],
  verification: {
    google: "EFxqc54yPCM1FbA3Vh2lN5Kyoz3HW4wvc3T_2zDFePQ",
  },
  openGraph: {
    title: "World Sponsor Link | Where Brands Meet Opportunities",
    description:
      "Discover sponsorship opportunities and connect brands with organizations, events, colleges, creators, and communities.",
    url: "https://world-sponsor-link.vercel.app",
    siteName: "World Sponsor Link",
    type: "website",
  },
  robots: { index: true, follow: true },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://world-sponsor-link.vercel.app/#organization",
      name: "World Sponsor Link",
      url: "https://world-sponsor-link.vercel.app",
      description: "An international marketplace connecting brands with sponsorship opportunities.",
      founder: { "@id": "https://world-sponsor-link.vercel.app/about#founder" },
    },
    {
      "@type": "Person",
      "@id": "https://world-sponsor-link.vercel.app/about#founder",
      name: "B V Sahith",
      jobTitle: "Founder and Creator of World Sponsor Link",
      url: "https://world-sponsor-link.vercel.app/about",
      worksFor: { "@id": "https://world-sponsor-link.vercel.app/#organization" },
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <DashboardThemeSync />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        {children}
      </body>
    </html>
  );
}
