import { notFound } from "next/navigation";
import GameBoard from "@/components/GameBoard";
import { campuses } from "@/lib/campuses";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ campus: string }>;
}) {
  const { campus: campusSlug } = await params;
  const campus = campuses[campusSlug];
  if (!campus) notFound();

  return createPageMetadata({
    title: `${campus.shortName} Practice Mode`,
    description: `Practice the ${campus.name} campus landmark guessing game with unlimited rounds and map-based distance clues.`,
    path: `/${campus.id}/practice/`,
    noIndex: true,
  });
}

export function generateStaticParams() {
  return Object.keys(campuses).map((campus) => ({ campus }));
}

export default async function PracticePage({
  params,
}: {
  params: Promise<{ campus: string }>;
}) {
  const { campus: campusSlug } = await params;
  const campus = campuses[campusSlug];
  if (!campus) notFound();

  return <GameBoard key={`practice-${campus.id}`} campus={campus} mode="practice" />;
}
