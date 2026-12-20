import { OffresView, offresMetadata } from "@/views/offres";

export const metadata = offresMetadata("fr");

export default function OffersPage() {
  return <OffresView locale="fr" />;
}
