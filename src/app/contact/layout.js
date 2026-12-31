import { Barlow, Barlow_Condensed } from "next/font/google";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-barlow",
  display: "swap",
});

export const viewport = {
  themeColor: "#0b0c1a",
};

export default function ContactLayout({ children }) {
  return (
    <div
      className={`${barlowCondensed.variable} ${barlow.variable} flex flex-1 flex-col`}
    >
      {children}
    </div>
  );
}
