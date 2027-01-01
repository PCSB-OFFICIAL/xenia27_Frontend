import Contact from "@/components/Contact/Contact";
import Footer from "@/components/Footer/Footer";
import { EVENTS } from "@/components/Contact/events";

export const metadata = {
  title: "Contact Us | Xenia '27",
  description: "Reach out to event contacts for Xenia '27.",
};

export const viewport = {
  themeColor: "#0b0c1a",
};

// exporting contact page
export default function ContactPage() {
  return (
    <>
      <Contact events={EVENTS} />
      <Footer />
    </>
  );
}
