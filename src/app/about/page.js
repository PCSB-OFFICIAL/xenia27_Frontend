import { Barlow, Barlow_Condensed } from "next/font/google";
import AboutStory from "@/components/About/AboutStory";

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-barlow",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-barlow-condensed",
});

export const metadata = {
  title: "About Us | Xenia '27 — PICT CSI",
  description: "Discover Xenia, PICT CSI and the community behind PICT's annual technical fest.",
};

export default function AboutPage() {
  return (
    <div className={`${barlow.variable} ${barlowCondensed.variable}`}>
      <AboutStory />
    </div>
  );
}
