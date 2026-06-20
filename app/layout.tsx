import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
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
  themeColor: "#080808",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-background text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
