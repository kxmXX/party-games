import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Velvet Party - jeux de soirée gratuits",
  description:
    "PWA premium gratuite de jeux de soirée adultes consentants, jouable hors ligne.",
  applicationName: "Velvet Party",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Velvet Party",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: "Velvet Party",
    description: "Jeux de soirée gratuits, consentants et hors ligne.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-zinc-950 text-white">{children}</body>
    </html>
  );
}
