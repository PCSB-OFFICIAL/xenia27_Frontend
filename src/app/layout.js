import { Barlow, Barlow_Condensed, Geist, Geist_Mono } from "next/font/google";
import Intro from "@/components/Intro/Intro";
import Navbar from "@/components/Navbar";
import PageTransition from "@/components/PageTransition/PageTransition";
import "./globals.css";

// layout
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

export const metadata = {
  title: "Xenia '27 — PICT CSI",
  description: "PICT CSI's annual technical fest, Xenia '27.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${barlow.variable} ${barlowCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* First loading screen: covers everything below until it fades out. */}
        <Intro />
        <Navbar />
        <PageTransition />
        <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
          {children}
        </div>
      </body>
    </html>
  );
}
