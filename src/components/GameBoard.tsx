"use client";

import dynamic from "next/dynamic";
import Fuse from "fuse.js";
import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  Flag,
  Search,
  Share2,
  X,
} from "lucide-react";
import Link from "next/link";
import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";
import AdBanner from "@/components/AdBanner";
import InfoModal from "@/components/InfoModal";
import {
  createGuessResult,
  getDailyTarget,
  getBearingDegrees,
  getDistanceLabel,
  getEmptyGameState,
  getLocalDateString,
  getRandomTarget,
  getYesterday,
  MAX_MAP_TAPS,
  TEMPERATURE_COLORS,
} from "@/lib/gameLogic";
import type {
  CampusData,
  GameState,
  GuessResult,
  Landmark,
  TemperatureTier,
} from "@/types/campus";

const CampusMap = dynamic(() => import("@/components/CampusMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[#e8e8e1]" />,
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isTemperature(value: unknown): value is TemperatureTier {
  return (
    value === "FOUND" ||
    value === "SCORCHING" ||
    value === "HOT" ||
    value === "WARM" ||
    value === "COOL" ||
    value === "FREEZING"
  );
}

function isGuessResult(value: unknown): value is GuessResult {
  return (
    isRecord(value) &&
    typeof value.landmarkId === "string" &&
    typeof value.distanceMeters === "number" &&
    Number.isFinite(value.distanceMeters) &&
    value.distanceMeters >= 0 &&
    isTemperature(value.temperature) &&
    typeof value.color === "string" &&
    /^#[0-9a-f]{6}$/i.test(value.color) &&
    (value.inputMethod === undefined ||
      value.inputMethod === "map" ||
      value.inputMethod === "type")
  );
}

function isGameState(value: unknown): value is GameState {
  return (
    isRecord(value) &&
    typeof value.date === "string" &&
    typeof value.puzzleNumber === "number" &&
    Number.isSafeInteger(value.puzzleNumber) &&
    Array.isArray(value.guesses) &&
    value.guesses.every(isGuessResult) &&
    typeof value.won === "boolean" &&
    typeof value.gaveUp === "boolean" &&
    !(value.won && value.gaveUp) &&
    (value.resultDismissed === undefined ||
      typeof value.resultDismissed === "boolean") &&
    typeof value.streak === "number" &&
    Number.isSafeInteger(value.streak) &&
    value.streak >= 0 &&
    (value.campusDataVersion === undefined ||
      (typeof value.campusDataVersion === "number" &&
        Number.isSafeInteger(value.campusDataVersion))) &&
    (value.targetLandmarkId === undefined ||
      typeof value.targetLandmarkId === "string")
  );
}

function readStoredGame(
  key: string,
  expectedDate: string,
): GameState | null {
  const stored = window.localStorage.getItem(key);
  if (!stored) return null;
  const parsed: unknown = JSON.parse(stored);
  if (
    !isGameState(parsed) ||
    parsed.date !== expectedDate
  ) {
    throw new Error(`Saved Uniguess game at "${key}" is not valid.`);
  }
  return parsed;
}

function createPracticeGameState(campus: CampusData, round = 1): GameState {
  return {
    date: "practice",
    puzzleNumber: round,
    guesses: [],
    won: false,
    gaveUp: false,
    streak: 0,
    campusDataVersion: campus.dataVersion ?? 1,
  };
}

function refreshGuessColors(game: GameState): GameState {
  return {
    ...game,
    guesses: game.guesses.map((guess) => ({
      ...guess,
      color: TEMPERATURE_COLORS[guess.temperature],
    })),
  };
}

function makeShareText(
  campus: CampusData,
  game: GameState,
  target: Landmark,
  mode: "daily" | "practice",
): string {
  const squares: Record<string, string> = {
    FOUND: "🟩",
    SCORCHING: "🟥",
    HOT: "🟧",
    WARM: "🟨",
    COOL: "🟦",
    FREEZING: "🟦",
  };
  const resultLine = game.gaveUp
    ? `${game.guesses.length} guesses · gave up`
    : `${game.guesses.length} ${game.guesses.length === 1 ? "guess" : "guesses"}`;
  const emojiLine = game.guesses.map((guess) => squares[guess.temperature]).join("");
  const puzzleLabel =
    mode === "practice" ? `Practice #${game.puzzleNumber}` : `#${game.puzzleNumber}`;
  return `Uniguess (${campus.shortName}) ${puzzleLabel} - ${resultLine}${emojiLine ? ` ${emojiLine}` : ""}${game.gaveUp ? `\nThe answer was ${target.name}.` : ""}`;
}

function GuessRow({
  result,
  landmark,
  onSelect,
  directionDegrees,
}: {
  result: GuessResult;
  landmark: Landmark;
  onSelect: () => void;
  directionDegrees?: number;
}) {
  return (
    <button className="guess-row group" onClick={onSelect}>
      <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: result.color }} />
      <span className="min-w-0 flex-1 truncate text-left font-medium text-slate-100">{landmark.name}</span>
      <span className="shrink-0 text-[11px] text-slate-400">{getDistanceLabel(result.distanceMeters)}</span>
      {directionDegrees !== undefined && (
        <span
          aria-label="Direction from your latest guess toward the answer"
          role="img"
          title="Direction to answer"
          className="ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6f0e9] text-[#64836f]"
        >
          <ArrowUp
            aria-hidden="true"
            size={14}
            style={{ transform: `rotate(${directionDegrees}deg)` }}
          />
        </span>
      )}
    </button>
  );
}

export default function GameBoard({
  campus,
  mode = "daily",
}: {
  campus: CampusData;
  mode?: "daily" | "practice";
}) {
  const [game, setGame] = useState<GameState>(() =>
    mode === "practice"
      ? createPracticeGameState(campus)
      : getEmptyGameState("1970-01-01"),
  );
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mobilePanelExpanded, setMobilePanelExpanded] = useState(false);
  const [focusLandmarkId, setFocusLandmarkId] = useState<string>();
  const [showInfo, setShowInfo] = useState(false);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const target = useMemo(() => {
    if (mode === "practice" && game.targetLandmarkId) {
      const practiceTarget = campus.landmarks.find(
        ({ id }) => id === game.targetLandmarkId,
      );
      if (practiceTarget) return practiceTarget;
    }
    return getDailyTarget(campus, game.date);
  }, [campus, game.date, game.targetLandmarkId, mode]);
  const guessedIds = useMemo(
    () => new Set(game.guesses.map(({ landmarkId }) => landmarkId)),
    [game.guesses],
  );
  const mapTapCount = useMemo(
    () => game.guesses.filter(({ inputMethod }) => inputMethod === "map").length,
    [game.guesses],
  );
  const searchResults = useMemo(() => {
    const matches = query.trim()
      ? new Fuse(campus.landmarks, {
          keys: ["name", "aliases"],
          threshold: 0.38,
          ignoreLocation: true,
        })
          .search(query.trim())
          .map(({ item }) => item)
      : campus.landmarks;
    return [...matches].sort((left, right) =>
      left.name.localeCompare(right.name, undefined, { sensitivity: "base" }),
    );
  }, [campus.landmarks, query]);
  const sortedGuesses = useMemo(
    () =>
      [...game.guesses].sort(
        (left, right) => left.distanceMeters - right.distanceMeters,
      ),
    [game.guesses],
  );
  const latestGuess = game.guesses[game.guesses.length - 1];
  const isFinished = game.won || game.gaveUp;
  const latestGuessLandmark = latestGuess
    ? campus.landmarks.find(({ id }) => id === latestGuess.landmarkId)
    : undefined;
  const latestGuessBearing =
    latestGuess &&
    latestGuessLandmark &&
    latestGuess.distanceMeters > 0 &&
    !isFinished
      ? getBearingDegrees(latestGuessLandmark.coordinates, target.coordinates)
      : undefined;
  const showSearchResults =
    isSearchFocused && ready && !isFinished && searchResults.length > 0;

  useEffect(() => {
    if (mode === "practice") {
      try {
        const storedGame = readStoredGame(
          `uniguess_practice_${campus.id}`,
          "practice",
        );
        const savedGame =
          storedGame &&
          storedGame.campusDataVersion === (campus.dataVersion ?? 1) &&
          storedGame.targetLandmarkId &&
          campus.landmarks.some(
            ({ id }) => id === storedGame.targetLandmarkId,
          )
            ? storedGame
            : null;
        if (storedGame && !savedGame) {
          console.warn("The saved practice game is outdated; starting a new round.");
        }
        const newGame =
          savedGame ??
          {
            ...createPracticeGameState(campus),
            targetLandmarkId: getRandomTarget(campus).id,
          };
        startTransition(() =>
          setGame(savedGame ? refreshGuessColors(newGame) : newGame),
        );
      } catch (error) {
        console.error("Could not restore the practice game.", error);
        startTransition(() =>
          setGame({
            ...createPracticeGameState(campus),
            targetLandmarkId: getRandomTarget(campus).id,
          }),
        );
      }
      startTransition(() => setReady(true));
      return;
    }

    const date = getLocalDateString();
    const key = `uniguess_${campus.id}_${date}`;
    try {
      const storedGame = readStoredGame(key, date);
      const savedGame =
        storedGame &&
        storedGame.campusDataVersion === (campus.dataVersion ?? 1) &&
        storedGame.guesses.every(({ landmarkId }) =>
          campus.landmarks.some(({ id }) => id === landmarkId),
        )
          ? storedGame
          : null;
      if (savedGame) {
        startTransition(() => setGame(refreshGuessColors(savedGame)));
      } else {
        if (storedGame) {
          console.warn("The saved daily game uses older campus data; today's progress was reset.");
        }
        const newGame = getEmptyGameState(date);
        newGame.campusDataVersion = campus.dataVersion ?? 1;
        const yesterdayDate = getYesterday(date);
        const yesterday = readStoredGame(
          `uniguess_${campus.id}_${yesterdayDate}`,
          yesterdayDate,
        );
        newGame.streak = yesterday?.won ? yesterday.streak : 0;
        startTransition(() => setGame(newGame));
      }
    } catch (error) {
      console.error("Could not restore the saved Uniguess game.", error);
      startTransition(() =>
        setGame({
          ...getEmptyGameState(date),
          campusDataVersion: campus.dataVersion ?? 1,
        }),
      );
    }
    startTransition(() => setReady(true));
  }, [campus, mode]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(
        mode === "practice"
          ? `uniguess_practice_${campus.id}`
          : `uniguess_${campus.id}_${game.date}`,
        JSON.stringify(game),
      );
    } catch (error) {
      console.error("Could not save the Uniguess game.", error);
    }
  }, [campus.id, game, mode, ready]);

  const submitGuess = useCallback(
    (landmarkId: string, inputMethod: "map" | "type" = "type") => {
      const landmark = campus.landmarks.find((item) => item.id === landmarkId);
      if (
        !ready ||
        !landmark ||
        guessedIds.has(landmarkId) ||
        isFinished ||
        (inputMethod === "map" && mapTapCount >= MAX_MAP_TAPS)
      ) {
        return;
      }
      const result = createGuessResult(landmark, target, inputMethod);
      setGame((current) => ({
        ...current,
        guesses: [...current.guesses, result],
        won: landmark.id === target.id,
        resultDismissed: false,
        streak: landmark.id === target.id ? current.streak + 1 : current.streak,
      }));
      setFocusLandmarkId(landmark.id);
      setQuery("");
      setActiveIndex(0);
    },
    [campus.landmarks, guessedIds, isFinished, mapTapCount, ready, target],
  );

  const chooseSearchResult = (landmark: Landmark) => {
    submitGuess(landmark.id);
    setIsSearchFocused(false);
    inputRef.current?.blur();
  };

  const shareResult = async () => {
    const text = makeShareText(campus, game, target, mode);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch (error) {
      console.error("Could not copy the Uniguess result.", error);
      window.prompt("Copy your Uniguess result:", text);
    }
  };

  const giveUp = () => {
    if (!ready || isFinished) return;
    setGame((current) => ({
      ...current,
      gaveUp: true,
      resultDismissed: false,
      streak: 0,
    }));
  };

  const dismissResult = () => {
    setGame((current) => ({ ...current, resultDismissed: true }));
  };

  const nextPracticeRound = () => {
    const nextTargetId = getRandomTarget(campus, target.id).id;
    setGame((current) => ({
      ...createPracticeGameState(campus, current.puzzleNumber + 1),
      targetLandmarkId: nextTargetId,
    }));
    setFocusLandmarkId(undefined);
    setMobilePanelExpanded(false);
  };

  return (
    <main className="pastel-game h-dvh overflow-hidden bg-[#f7f5ef] text-[#49465b]">
      <div className="flex h-full flex-col overflow-hidden">
        <section className="relative min-h-0 flex-1 overflow-hidden">
          <CampusMap
            campus={campus}
            results={game.guesses}
            focusLandmarkId={focusLandmarkId}
            canGuess={mapTapCount < MAX_MAP_TAPS}
            onGuess={(landmarkId) => submitGuess(landmarkId, "map")}
            mobileMenuItems={
              <>
                <Link
                  href="/"
                  className="map-glass flex h-10 items-center gap-2 px-3 text-sm font-semibold tracking-tight"
                >
                  <ArrowLeft size={16} className="text-emerald-300" />
                  <span>UNIGUESS</span>
                </Link>
                <button
                  className="map-glass icon-button text-slate-700"
                  aria-label="How to play and information"
                  onClick={() => setShowInfo(true)}
                >
                  <CircleHelp size={18} />
                </button>
              </>
            }
          />
          <header className="absolute left-3 right-3 top-3 z-[500] hidden items-center justify-between gap-2 md:left-5 md:right-5 md:top-4 lg:flex">
            <Link href="/" className="map-glass flex h-10 items-center gap-2 px-3 text-sm font-semibold tracking-tight">
              <ArrowLeft size={16} className="text-emerald-300" />
              <span>UNIGUESS</span>
            </Link>
            <div className="map-glass hidden items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 lg:flex">
              <span className="h-2 w-2 rounded-full bg-[#a9c7ae]" />
              {mode === "practice" ? "PRACTICE MODE" : "DAILY CAMPUS PUZZLE"}
              <span className="text-slate-400">·</span>
              {mode === "practice" ? `ROUND ${game.puzzleNumber}` : `#${game.puzzleNumber}`}
            </div>
            <div className="flex gap-2">
              <button
                className="map-glass icon-button text-slate-700"
                aria-label="How to play and information"
                onClick={() => setShowInfo(true)}
              >
                <CircleHelp size={18} />
              </button>
              <div className="map-glass hidden items-center gap-2 px-3 text-xs font-semibold text-slate-700 lg:flex">
                {mode === "practice" ? (
                  <><span>∞</span> endless rounds</>
                ) : (
                  <><span>🔥</span> {game.streak} day streak</>
                )}
              </div>
            </div>
          </header>

          <aside className="game-panel absolute left-3 top-2 z-[500] flex max-h-[58%] w-[min(390px,calc(100%-24px))] flex-col overflow-visible lg:bottom-5 lg:left-5 lg:top-auto lg:max-h-[calc(100%-92px)]">
            <div className="border-b border-white/10 px-4 pb-3 pt-4 md:px-5">
              <div className="mb-2 flex items-center justify-between gap-2 lg:hidden">
                <span className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7d927e]">
                  {campus.shortName} · {mode === "practice" ? "Practice" : "Daily"}
                </span>
                <button
                  type="button"
                  className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-white/10"
                  aria-expanded={mobilePanelExpanded}
                  aria-controls="game-details"
                  aria-label={
                    mobilePanelExpanded
                      ? "Collapse game details"
                      : "Expand game details and guess history"
                  }
                  onClick={() =>
                    setMobilePanelExpanded((expanded) => !expanded)
                  }
                >
                  {mobilePanelExpanded ? "Collapse" : `${game.guesses.length} guesses`}
                  {mobilePanelExpanded ? (
                    <ChevronDown size={14} />
                  ) : (
                    <ChevronUp size={14} />
                  )}
                </button>
              </div>
              <div
                id="game-details"
                className={`${mobilePanelExpanded ? "block" : "hidden"} lg:block`}
              >
                <p className="eyebrow">
                  {campus.shortName} · {mode === "practice" ? "PRACTICE MODE" : "THE DAILY LANDMARK"}
                </p>
                <h1 className="mt-1 text-[19px] font-semibold leading-tight tracking-tight md:text-xl">{campus.name}</h1>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-400">
                    {mode === "practice"
                      ? "Practice with an endless stream of random buildings."
                      : "Find today's hidden campus landmark."}
                  </p>
                  <Link
                    className={
                      mode === "practice"
                        ? "shrink-0 text-[11px] font-medium text-emerald-300 hover:text-emerald-200"
                        : "inline-flex shrink-0 items-center rounded-lg border border-[#c6d9ca] bg-[#d9e9dc] px-3 py-1.5 text-xs font-bold text-[#3e5a44] shadow-sm transition hover:bg-[#c9dfce] hover:shadow-md"
                    }
                    href={mode === "practice" ? `/${campus.id}` : `/${campus.id}/practice`}
                  >
                    {mode === "practice" ? "Daily game" : "Practice"}
                  </Link>
                </div>
              </div>
              <form
                className={`relative ${mobilePanelExpanded ? "mt-3" : "mt-1"} lg:mt-3`}
                onSubmit={(event) => {
                  event.preventDefault();
                  const selected = searchResults[activeIndex];
                  if (selected && !guessedIds.has(selected.id)) {
                    chooseSearchResult(selected);
                  }
                }}
              >
                <label className="sr-only" htmlFor="landmark-search">Search campus landmarks</label>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
                <input
                  ref={inputRef}
                  id="landmark-search"
                  autoComplete="off"
                  disabled={!ready || isFinished}
                  className="search-field"
                  placeholder="Type or browse buildings..."
                  value={query}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown" && searchResults.length) {
                      event.preventDefault();
                      setActiveIndex((index) => (index + 1) % searchResults.length);
                    } else if (event.key === "ArrowUp" && searchResults.length) {
                      event.preventDefault();
                      setActiveIndex((index) => (index - 1 + searchResults.length) % searchResults.length);
                    } else if (event.key === "Escape") {
                      setQuery("");
                      setIsSearchFocused(false);
                    }
                  }}
                  role="combobox"
                  aria-expanded={showSearchResults}
                  aria-controls="landmark-options"
                  aria-autocomplete="list"
                />
                <span className="mt-1 block text-[10px] text-slate-500">
                  Map taps: {mapTapCount}/{MAX_MAP_TAPS} · Type a name for more guesses
                </span>
                {query && (
                  <button
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-white"
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
                {showSearchResults && (
                  <ul
                    id="landmark-options"
                    className="absolute left-0 right-0 top-[calc(100%+6px)] z-[800] max-h-64 overflow-y-auto overscroll-contain rounded-xl border border-[#e6e1eb] bg-[#fffdfa] p-1 shadow-xl"
                    role="listbox"
                  >
                    {searchResults.map((landmark, index) => {
                      const alreadyGuessed = guessedIds.has(landmark.id);
                      return (
                        <li key={landmark.id} role="option" aria-selected={activeIndex === index}>
                          <button
                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50 ${activeIndex === index ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5"}`}
                            type="button"
                            disabled={alreadyGuessed}
                            onMouseDown={(event) => event.preventDefault()}
                            onMouseEnter={() => setActiveIndex(index)}
                            onClick={() => chooseSearchResult(landmark)}
                          >
                            <span>{landmark.name}</span>
                            {alreadyGuessed ? (
                              <span className="ml-3 text-[10px] text-slate-500">Guessed</span>
                            ) : (
                              <ArrowUpRight size={14} className="text-slate-500" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </form>
              {!mobilePanelExpanded && latestGuess && (
                <div className="mt-2 flex items-center justify-between gap-2 lg:hidden">
                  <span className="flex min-w-0 items-center gap-2 truncate text-xs text-slate-500">
                    {latestGuessBearing !== undefined && (
                      <span
                        aria-label="Direction from your latest guess toward the answer"
                        role="img"
                        title="Direction to answer"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6f0e9] text-[#64836f]"
                      >
                        <ArrowUp
                          aria-hidden="true"
                          size={14}
                          style={{ transform: `rotate(${latestGuessBearing}deg)` }}
                        />
                      </span>
                    )}
                    <span
                      className="h-3 w-3 shrink-0 rounded-sm"
                      style={{
                        backgroundColor: latestGuess.color,
                      }}
                    />
                    Last distance: {getDistanceLabel(latestGuess.distanceMeters)}
                  </span>
                  <button
                    type="button"
                    className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-emerald-300 hover:bg-white/10"
                    onClick={() => setMobilePanelExpanded(true)}
                  >
                    History
                  </button>
                </div>
              )}
            </div>

            <div
              className={`${mobilePanelExpanded ? "flex" : "hidden"} min-h-0 flex-1 flex-col px-4 py-3 md:px-5 lg:flex`}
            >
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">Your guesses</h2>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] tabular-nums text-slate-400">{game.guesses.length}</span>
              </div>
              {sortedGuesses.length === 0 ? (
                <div className="flex min-h-[72px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 text-center">
                  <p className="text-xs text-slate-400">Use up to {MAX_MAP_TAPS} map taps, then type building names</p>
                  <p className="mt-1 text-[11px] text-slate-600">Guesses reveal their distance to the answer</p>
                </div>
              ) : (
                <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
                  {sortedGuesses.map((result) => {
                    const landmark = campus.landmarks.find(({ id }) => id === result.landmarkId);
                    return landmark ? (
                      <GuessRow
                        key={result.landmarkId}
                        result={result}
                        landmark={landmark}
                        directionDegrees={
                          result.landmarkId === latestGuess?.landmarkId
                            ? latestGuessBearing
                            : undefined
                        }
                        onSelect={() => setFocusLandmarkId(landmark.id)}
                      />
                    ) : null;
                  })}
                </div>
              )}
              {mode === "practice" && isFinished ? (
                <button className="primary-button mt-3 w-full" onClick={nextPracticeRound}>
                  <ArrowUpRight size={16} /> Next random building
                </button>
              ) : (
                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                  <p className="text-[11px] text-slate-500">Closer guesses rise to the top</p>
                  <button
                    className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-slate-200 disabled:opacity-40"
                    disabled={!ready || isFinished}
                    onClick={giveUp}
                  >
                    <Flag size={13} /> Give up
                  </button>
                </div>
              )}
            </div>
          </aside>

          {!ready && (
            <div className="absolute inset-0 z-[900] flex items-center justify-center bg-[#f7f5ef]/70 backdrop-blur-[2px]">
              <div className="rounded-xl border border-[#e6e1eb] bg-[#fffdfa] px-5 py-3 text-sm text-slate-300">Loading today&apos;s puzzle…</div>
            </div>
          )}
          {isFinished && ready && !game.resultDismissed && (
            <div className="modal-backdrop z-[1200]">
              <section className="modal-card text-center" role="dialog" aria-modal="true" aria-labelledby="result-title">
                <button
                  aria-label="Close result and return to the map"
                  className="icon-button absolute right-3 top-3 text-slate-500"
                  onClick={dismissResult}
                >
                  <X size={18} />
                </button>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e6f0e9] text-2xl">
                  {game.won ? "🎉" : "🧭"}
                </div>
                <p className="eyebrow mt-4">
                  {campus.shortName} · {mode === "practice" ? `PRACTICE ROUND ${game.puzzleNumber}` : `PUZZLE #${game.puzzleNumber}`}
                </p>
                <h2 id="result-title" className="mt-2 text-2xl font-semibold tracking-tight text-white">
                  {mode === "practice"
                    ? game.won
                      ? "Practice round complete!"
                      : "Try another building"
                    : game.won
                      ? "You found it!"
                      : "Tomorrow is another day"}
                </h2>
                <p className="mt-3 text-sm text-slate-400">{game.won ? `Solved in ${game.guesses.length} ${game.guesses.length === 1 ? "guess" : "guesses"}` : "The landmark was…"}</p>
                <p className="mt-1 text-lg font-semibold text-emerald-300">{target.name}</p>
                <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-white/[0.04] p-3">
                  <div>
                    <div className="text-xl font-semibold text-white">{game.guesses.length}</div>
                    <div className="text-[10px] uppercase tracking-widest text-slate-500">Guesses</div>
                  </div>
                  <div>
                    <div className="text-xl font-semibold text-white">
                      {mode === "practice" ? "∞" : `${game.streak} 🔥`}
                    </div>
                    <div className="text-[10px] uppercase tracking-widest text-slate-500">
                      {mode === "practice" ? "Practice" : "Day streak"}
                    </div>
                  </div>
                </div>
                <div aria-label="Guess pattern" className="mt-4 flex min-h-7 flex-wrap justify-center gap-1">
                  {game.guesses.map((guess) => (
                    <span key={guess.landmarkId} className="h-5 w-5 rounded" title={guess.temperature} style={{ backgroundColor: guess.color }} />
                  ))}
                </div>
                {mode === "practice" ? (
                  <button className="primary-button mt-5 w-full" onClick={nextPracticeRound}>
                    <ArrowUpRight size={16} /> Next random building
                  </button>
                ) : (
                  <button className="primary-button mt-5 w-full" onClick={shareResult}>
                    <Share2 size={16} /> {copied ? "Copied to clipboard!" : "Share result"}
                  </button>
                )}
                <button
                  className="mt-3 text-xs font-medium text-[#777487] hover:text-[#49465b]"
                  onClick={dismissResult}
                >
                  Continue to map
                </button>
              </section>
            </div>
          )}
          {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}
        </section>
        <AdBanner />
      </div>
    </main>
  );
}
