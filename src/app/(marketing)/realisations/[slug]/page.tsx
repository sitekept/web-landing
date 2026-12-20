import {
  RealisationView,
  getRealisationStaticParams,
  realisationMetadata,
} from "@/views/realisation";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Une adresse inconnue passe par `notFound()` : page 404 du site, statut 404.
export function generateStaticParams() {
  return getRealisationStaticParams();
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  return realisationMetadata("fr", slug);
}

export default async function WorkDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <RealisationView locale="fr" slug={slug} />;
}
