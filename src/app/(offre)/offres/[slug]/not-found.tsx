import { NotFoundView, notFoundMetadata } from "@/views/not-found";

export const metadata = notFoundMetadata("fr");

export default function NotFound() {
  return <NotFoundView locale="fr" />;
}
