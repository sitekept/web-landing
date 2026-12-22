import { MilaView, milaMetadata } from "@/views/mila";

export const metadata = milaMetadata("en");

export default function MilaPage() {
  return <MilaView locale="en" />;
}
