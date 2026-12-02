import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SUSTAIN-IQ 2026 | Problem Statement Selection — IVC & Dept. of Civil, VVCE",
  description:
    "Official Problem Statement Selection Portal for SUSTAIN-IQ 2026 — 24-Hour National-Level Multidisciplinary Sustainability Hackathon organized by Dept. of Civil Engineering & IVC, VVCE, Mysuru in collaboration with inunity.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#050b08] text-slate-100 font-sans">
        {children}
      </body>
    </html>
  );
}
