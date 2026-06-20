import type { Metadata, Viewport } from "next";
import { Fraunces, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Editorial display serif — the signature voice. Optical, characterful.
const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

// Warm, high-x-height grotesque for body + UI. Not Inter, not Geist.
const sans = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Monospace reserved for data, timestamps, and bracket tokens.
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3100";
const TITLE = "Followup.ai — Every call. Logged. Automatically.";
const DESCRIPTION =
  "AI-powered meeting-to-CRM sync. Followup.ai transcribes your sales calls and pushes structured data — contacts, action items, deal stage — straight to HubSpot.";

export const metadata: Metadata = {
  title: {
    default: TITLE,
    template: "%s — Followup.ai",
  },
  description: DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  applicationName: "Followup.ai",
  keywords: [
    "CRM automation",
    "sales call transcription",
    "HubSpot sync",
    "meeting notes AI",
    "sales productivity",
    "Zoom CRM integration",
  ],
  authors: [{ name: "Followup.ai" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Followup.ai",
    url: SITE_URL,
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0907",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <body className="grain min-h-screen bg-background text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
