import {
  OffreView,
  getOffreStaticParams,
  offreMetadata,
} from "@/views/offre";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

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
