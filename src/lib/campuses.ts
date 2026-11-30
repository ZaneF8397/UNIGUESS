import duke from "@/data/campuses/duke.json";
import ncsu from "@/data/campuses/ncsu.json";
import unc from "@/data/campuses/unc.json";
import type { CampusData } from "@/types/campus";

export const campuses: Record<string, CampusData> = {
  ncsu: ncsu as CampusData,
  duke: duke as CampusData,
  unc: unc as CampusData,
};
