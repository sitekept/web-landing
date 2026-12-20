import {
  OffreView,
  getOffreStaticParams,
  offreMetadata,
} from "@/views/offre";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Une adresse inconnue passe par `notFound()` : page 404 du site, statut 404.
export function generateStaticParams() {
  return getOffreStaticParams("en");
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  return offreMetadata("en", slug);
}

export default async function OfferPage({ params }: PageProps) {
  const { slug } = await params;
  return <OffreView locale="en" slug={slug} />;
}
