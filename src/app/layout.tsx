import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// Body and UI text: clean and modern. Big headlines: a bold, modern display face.
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  // Absolute base for share previews: explicit setting, else Vercel's production domain, else local dev.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  ),
  title: {
    default: "LINCSSA · Linguistics and Communication Studies Students' Association",
    template: "%s · LINCSSA",
  },
  description:
    "The official record of LINCSSA, the Linguistics and Communication Studies Students' Association of Osun State University: its executives, past leaders and history.",
  icons: { icon: "/brand/lincssa-logo.png", apple: "/brand/lincssa-logo.png" },
  openGraph: {
    type: "website",
    siteName: "LINCSSA",
    images: [{ url: "/brand/lincssa-logo.png", width: 1600, height: 1600, alt: "LINCSSA crest" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf8f3" },
    { media: "(prefers-color-scheme: dark)", color: "#120d0c" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" className={`${jakarta.variable} ${bricolage.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
