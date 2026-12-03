import { notFound } from "next/navigation";
import GameBoard from "@/components/GameBoard";
import { campuses } from "@/lib/campuses";
import { getCampusMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ campus: string }>;
}) {
  const { campus: campusSlug } = await params;
  const campus = campuses[campusSlug];
  if (!campus) notFound();

  return getCampusMetadata(campus);
}

export function generateStaticParams() {
  return Object.keys(campuses).map((campus) => ({ campus }));
}

export default async function CampusPage({
  params,
}: {
  params: Promise<{ campus: string }>;
}) {
  const { campus: campusSlug } = await params;
  const campus = campuses[campusSlug];
  if (!campus) notFound();

  return <GameBoard key={`daily-${campus.id}`} campus={campus} />;
}
