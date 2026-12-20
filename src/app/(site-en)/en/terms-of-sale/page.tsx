import { ConditionsView, conditionsMetadata } from "@/views/conditions";

export const metadata = conditionsMetadata("en");

export default function Page() {
  return <ConditionsView locale="en" />;
}
