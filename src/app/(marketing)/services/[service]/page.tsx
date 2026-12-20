import {
  ServiceView,
  getServiceStaticParams,
  serviceMetadata,
} from "@/views/service";

interface PageProps {
  params: Promise<{ service: string }>;
}

// Les 4 services du registre, et rien d'autre : une adresse inconnue est une 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getServiceStaticParams("fr");
}

export async function generateMetadata({ params }: PageProps) {
  const { service } = await params;
  return serviceMetadata("fr", service);
}

export default async function ServicePage({ params }: PageProps) {
  const { service } = await params;
  return <ServiceView locale="fr" slug={service} />;
}
