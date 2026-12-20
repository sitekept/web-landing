import { RealisationsView, realisationsMetadata } from "@/views/realisations";

export const metadata = realisationsMetadata("en");

export default function WorkPage() {
  return <RealisationsView locale="en" />;
}
