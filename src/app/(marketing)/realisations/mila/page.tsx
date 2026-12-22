import { MilaView, milaMetadata } from "@/views/mila";

export const metadata = milaMetadata("fr");

export default function MilaPage() {
  return <MilaView locale="fr" />;
}
