import { BookACallView, bookACallMetadata, type BookACallQuery } from "@/views/book-a-call";

export const metadata = bookACallMetadata("fr");

/** L'adresse est lue au rendu : le formulaire sans JavaScript garde l'offre et l'origine. */
export default async function BookACallPage({
  searchParams,
}: {
  searchParams: Promise<BookACallQuery>;
}) {
  return <BookACallView locale="fr" query={await searchParams} />;
}
