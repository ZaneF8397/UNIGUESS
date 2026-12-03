import type {
  CampusData,
  Coordinates,
  GameState,
  GuessResult,
  Landmark,
  TemperatureTier,
} from "@/types/campus";

export const LAUNCH_DATE = "2025-01-01";
export const MAX_MAP_TAPS = 3;

export const TEMPERATURE_COLORS: Record<TemperatureTier, string> = {
  FOUND: "#79c99b",
  SCORCHING: "#e88c96",
  HOT: "#eead7a",
  WARM: "#e5cf7f",
  COOL: "#8bc2d7",
  FREEZING: "#9098cc",
};

export function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateOrdinal(dateString: string): number {
  const [year, month, day] = dateString.split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

export function getPuzzleNumber(dateString: string): number {
  return Math.max(1, dateOrdinal(dateString) - dateOrdinal(LAUNCH_DATE) + 1);
}

function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number): () => number {
  let value = seed;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function getDailyTargetForDate(
  campus: CampusData,
  dateString: string,
  previousTargetId?: string,
): Landmark {
  const random = seededRandom(hashSeed(`${dateString}:${campus.id}`));
  const target = campus.landmarks[
    Math.floor(random() * campus.landmarks.length)
  ];
  if (
    target.id !== previousTargetId ||
    campus.landmarks.length < 2
  ) {
    return target;
  }

  const alternatives = campus.landmarks.filter(
    ({ id }) => id !== previousTargetId,
  );
  const fallbackRandom = seededRandom(
    hashSeed(`${dateString}:${campus.id}:no-repeat`),
  );
  return alternatives[Math.floor(fallbackRandom() * alternatives.length)];
}

export function getDailyTarget(
  campus: CampusData,
  dateString: string,
): Landmark {
  if (campus.landmarks.length === 0) {
    throw new Error(`Campus "${campus.id}" has no landmarks.`);
  }

  const launchOrdinal = dateOrdinal(LAUNCH_DATE);
  const targetOrdinal = dateOrdinal(dateString);
  if (!Number.isFinite(targetOrdinal) || targetOrdinal < launchOrdinal) {
    return getDailyTargetForDate(campus, dateString);
  }

  let target = campus.landmarks[0];
  let previousTargetId: string | undefined;
  for (let ordinal = launchOrdinal; ordinal <= targetOrdinal; ordinal += 1) {
    const currentDate = new Date(ordinal * 86_400_000)
      .toISOString()
      .slice(0, 10);
    target = getDailyTargetForDate(campus, currentDate, previousTargetId);
    previousTargetId = target.id;
  }
  return target;
}

export function getRandomTarget(
  campus: CampusData,
  excludeLandmarkId?: string,
): Landmark {
  if (campus.landmarks.length === 0) {
    throw new Error(`Campus "${campus.id}" has no landmarks.`);
  }
  const alternatives = campus.landmarks.filter(
    ({ id }) => id !== excludeLandmarkId,
  );
  const choices = alternatives.length > 0 ? alternatives : campus.landmarks;
  return choices[Math.floor(Math.random() * choices.length)];
}

export function haversineDistance(
  from: Coordinates,
  to: Coordinates,
): number {
  const earthRadiusMeters = 6_371_000;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(to[1] - from[1]);
  const longitudeDelta = toRadians(to[0] - from[0]);
  const fromLatitude = toRadians(from[1]);
  const toLatitude = toRadians(to[1]);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(fromLatitude) *
      Math.cos(toLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 2 * earthRadiusMeters * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getTemperature(distanceMeters: number): {
  temperature: TemperatureTier;
  color: string;
} {
  let temperature: TemperatureTier;
  if (distanceMeters === 0) temperature = "FOUND";
  else if (distanceMeters < 150) temperature = "SCORCHING";
  else if (distanceMeters < 400) temperature = "HOT";
  else if (distanceMeters < 850) temperature = "WARM";
  else if (distanceMeters < 1400) temperature = "COOL";
  else temperature = "FREEZING";
  return { temperature, color: TEMPERATURE_COLORS[temperature] };
}

export function createGuessResult(
  guess: Landmark,
  target: Landmark,
  inputMethod: "map" | "type",
): GuessResult {
  const distanceMeters = haversineDistance(guess.coordinates, target.coordinates);
  return {
    landmarkId: guess.id,
    distanceMeters,
    ...getTemperature(distanceMeters),
    inputMethod,
  };
}

export function getDistanceLabel(distanceMeters: number): string {
  const feet = distanceMeters * 3.28084;
  return distanceMeters < 1000
    ? `${Math.round(distanceMeters)} m · ${Math.round(feet).toLocaleString()} ft`
    : `${(distanceMeters / 1000).toFixed(1)} km · ${Math.round(feet).toLocaleString()} ft`;
}

export function getYesterday(dateString: string): string {
  const [year, month, day] = dateString.split("-").map(Number);
  const yesterday = new Date(year, month - 1, day - 1);
  return getLocalDateString(yesterday);
}

export function getEmptyGameState(dateString: string): GameState {
  return {
    date: dateString,
    puzzleNumber: getPuzzleNumber(dateString),
    guesses: [],
    won: false,
    gaveUp: false,
    streak: 0,
  };
}
