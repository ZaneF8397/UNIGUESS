import { notFound } from "next/navigation";
import GameBoard from "@/components/GameBoard";
import { campuses } from "@/lib/campuses";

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

  return <GameBoard campus={campus} mode="practice" />;
}
