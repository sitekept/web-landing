import { BookingDialog } from "./_components/booking-dialog";
import { BookingPill } from "./_components/booking-pill";
import { DemoLine } from "./_components/demo-line";
import { StickyBooking } from "./_components/sticky-booking";
import { ScrollMotion } from "./_motion/scroll-motion";
import { Care } from "./_sections/care";
import { Final } from "./_sections/final";
import { Hero } from "./_sections/hero";
import { Info } from "./_sections/info";
import { Team } from "./_sections/team";
import { Visit } from "./_sections/visit";

export default function CabinetDentairePage() {
  return (
    <>
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <DemoLine />
      <BookingPill />
      <main id="contenu">
        <Hero />
        <Visit />
        <Care />
        <Team />
        <Info />
        <Final />
      </main>
      <StickyBooking />
      <BookingDialog />
      <ScrollMotion />
    </>
  );
}
