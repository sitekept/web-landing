import { OffresView, offresMetadata } from "@/views/offres";

export const metadata = offresMetadata("en");

export default function OffersPage() {
  return <OffresView locale="en" />;
}
