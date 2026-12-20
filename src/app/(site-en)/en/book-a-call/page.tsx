import { BookACallView, bookACallMetadata } from "@/views/book-a-call";

export const metadata = bookACallMetadata("en");

export default function BookACallPage() {
  return <BookACallView locale="en" />;
}
