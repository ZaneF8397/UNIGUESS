import ncsu from "@/data/campuses/ncsu.json";
import type { CampusData } from "@/types/campus";

export const campuses: Record<string, CampusData> = {
  ncsu: ncsu as CampusData,
};
