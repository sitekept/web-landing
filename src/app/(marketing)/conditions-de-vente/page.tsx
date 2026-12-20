import { ConditionsView, conditionsMetadata } from "@/views/conditions";

export const metadata = conditionsMetadata("fr");

export default function Page() {
  return <ConditionsView locale="fr" />;
}
