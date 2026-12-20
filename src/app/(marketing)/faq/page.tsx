import { FaqView, faqMetadata } from "@/views/faq";

export const metadata = faqMetadata("fr");

export default function Page() {
  return <FaqView locale="fr" />;
}
