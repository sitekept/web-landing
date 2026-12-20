import { BookACallView, bookACallMetadata } from "@/views/book-a-call";

export const metadata = bookACallMetadata("fr");

export default function BookACallPage() {
  return <BookACallView locale="fr" />;
}
