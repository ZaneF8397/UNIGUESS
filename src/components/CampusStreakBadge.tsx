"use client";

import { useSyncExternalStore } from "react";
import { getLocalDateString, getYesterday } from "@/lib/gameLogic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readDailyGame(campusId: string, date: string) {
  const key = `uniguess_${campusId}_${date}`;
  const stored = window.localStorage.getItem(key);
  if (!stored) return null;

  const parsed: unknown = JSON.parse(stored);
  if (
    !isRecord(parsed) ||
    parsed.date !== date ||
    typeof parsed.won !== "boolean" ||
    typeof parsed.gaveUp !== "boolean" ||
    typeof parsed.streak !== "number" ||
    !Number.isSafeInteger(parsed.streak) ||
    parsed.streak < 0
  ) {
    throw new Error(`Saved Uniguess game at "${key}" is not valid.`);
  }
  return {
    won: parsed.won,
    gaveUp: parsed.gaveUp,
    streak: parsed.streak,
  };
}

function getCampusStreak(campusId: string): number {
  try {
    const today = getLocalDateString();
    const todayGame = readDailyGame(campusId, today);
    if (todayGame) return todayGame.gaveUp ? 0 : todayGame.streak;

    const yesterdayGame = readDailyGame(campusId, getYesterday(today));
    return yesterdayGame?.won ? yesterdayGame.streak : 0;
  } catch (error) {
    console.error(`Could not read the ${campusId} streak.`, error);
    return 0;
  }
}

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export default function CampusStreakBadge({
  campusId,
}: {
  campusId: string;
}) {
  const streak = useSyncExternalStore(
    subscribeToStorage,
    () => getCampusStreak(campusId),
    () => 0,
  );

  return (
    <span
      aria-label={`${streak} day streak`}
      className="rounded-full bg-[#fff4e6] px-3 py-1 text-[11px] font-semibold text-[#8a6847]"
    >
      🔥 {streak} day streak
    </span>
  );
}
