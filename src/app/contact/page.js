import Contact from "@/components/Contact/Contact";
import { EVENTS } from "@/components/Contact/events";

export const metadata = {
  title: "Contact Us | Xenia '27",
  description: "Reach out to event contacts for Xenia '27.",
};

// exporting contact page
export default function ContactPage() {
  return <Contact events={EVENTS} />;
}
