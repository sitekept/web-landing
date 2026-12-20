import {
  BlogPostView,
  blogPostMetadata,
  getBlogStaticParams,
} from "@/views/blog-post";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

// Une adresse inconnue passe par `notFound()` : page 404 du site, statut 404.
export function generateStaticParams() {
  return getBlogStaticParams("en");
}

export async function generateMetadata({ params }: BlogPostPageProps) {
  const { slug } = await params;
  return blogPostMetadata("en", slug);
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  return <BlogPostView locale="en" slug={slug} />;
}
