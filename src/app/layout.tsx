import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Inter,
  Noto_Sans_Ethiopic,
  Noto_Serif_Ethiopic,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const notoSerifEthiopic = Noto_Serif_Ethiopic({
  subsets: ["ethiopic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ethiopic-serif",
  display: "swap",
});

const notoSansEthiopic = Noto_Sans_Ethiopic({
  subsets: ["ethiopic"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-ethiopic-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Hana Tesfaye | Independent Lawyer — Addis Ababa, Ethiopia",
    template: "%s | Hana Tesfaye",
  },
  description:
    "Trusted Counsel. Clear Direction. Confident Decisions. Independent legal counsel in Addis Ababa, Ethiopia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} ${notoSerifEthiopic.variable} ${notoSansEthiopic.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-ivory text-charcoal font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
