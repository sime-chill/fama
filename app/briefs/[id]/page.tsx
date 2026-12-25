import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BriefReader } from '@/components/brief-reader';
import briefs from '@/data/briefs.json';

type PageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return briefs.issues.map(({ date }) => ({ id: date }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const issue = briefs.issues.find((row) => row.date === id);
  if (!issue) return {};
  const title = `${id} 半周报｜FAMA`;
  const url = `https://yhhe.top/fama/briefs/${id}/`;
  return {
    title,
    description: issue.title,
    alternates: { canonical: url },
    openGraph: { title, description: issue.title, url, type: 'article' },
  };
}

export default async function IssuePage({ params }: PageProps) {
  const { id } = await params;
  const issue = briefs.issues.find((row) => row.date === id);
  if (!issue) notFound();
  return <BriefReader issue={issue} />;
}
