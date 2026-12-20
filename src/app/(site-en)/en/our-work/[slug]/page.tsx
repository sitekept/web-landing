import {
  RealisationView,
  getRealisationStaticParams,
  realisationMetadata,
} from "@/views/realisation";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getRealisationStaticParams();
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  return realisationMetadata("en", slug);
}

export default async function WorkDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <RealisationView locale="en" slug={slug} />;
}
