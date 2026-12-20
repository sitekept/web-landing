import { RealisationsView, realisationsMetadata } from "@/views/realisations";

export const metadata = realisationsMetadata("fr");

export default function WorkPage() {
  return <RealisationsView locale="fr" />;
}
