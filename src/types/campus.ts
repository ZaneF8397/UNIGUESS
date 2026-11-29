export type Coordinates = [longitude: number, latitude: number];

export interface Landmark {
  id: string;
  name: string;
  aliases: string[];
  coordinates: Coordinates;
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon;
}

export interface CampusData {
  id: string;
  name: string;
  shortName: string;
  center: Coordinates;
  zoom: number;
  dataVersion?: number;
  landmarks: Landmark[];
}

export type TemperatureTier =
  | "FOUND"
  | "SCORCHING"
  | "HOT"
  | "WARM"
  | "COOL"
  | "FREEZING";

export interface GuessResult {
  landmarkId: string;
  distanceMeters: number;
  temperature: TemperatureTier;
  color: string;
  inputMethod?: "map" | "type";
}

export interface GameState {
  date: string;
  puzzleNumber: number;
  guesses: GuessResult[];
  won: boolean;
  gaveUp: boolean;
  resultDismissed?: boolean;
  streak: number;
  campusDataVersion?: number;
  targetLandmarkId?: string;
}
