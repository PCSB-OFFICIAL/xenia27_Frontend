import EventMap from "@/components/EventMap/EventMap";
import Footer from "@/components/Footer/Footer";

export const viewport = {
  themeColor: "#0b0c1a",
};

export default function Home() {
  return (
    <>
      <EventMap />
      <Footer />
    </>
  );
}
