"use client";

import { useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { MAX_MAP_TAPS } from "@/lib/gameLogic";

const WELCOME_SEEN_KEY = "uniguess_welcome_seen";
const WELCOME_CHANGE_EVENT = "uniguess-welcome-change";
let dismissedInMemory = false;

function subscribeToWelcome(callback: () => void) {
  window.addEventListener(WELCOME_CHANGE_EVENT, callback);
  return () => window.removeEventListener(WELCOME_CHANGE_EVENT, callback);
}

function getWelcomeSnapshot() {
  if (dismissedInMemory) return false;
  try {
    return window.sessionStorage.getItem(WELCOME_SEEN_KEY) !== "true";
  } catch {
    return true;
  }
}

function getServerSnapshot() {
  return false;
}

function dismissWelcome() {
  dismissedInMemory = true;
  try {
    window.sessionStorage.setItem(WELCOME_SEEN_KEY, "true");
  } catch (error) {
    console.error("Could not save the welcome dialog state.", error);
  }
  window.dispatchEvent(new Event(WELCOME_CHANGE_EVENT));
}

export default function WelcomeDialog() {
  const isOpen = useSyncExternalStore(
    subscribeToWelcome,
    getWelcomeSnapshot,
    getServerSnapshot,
  );

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop z-[1300]"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) dismissWelcome();
      }}
    >
      <section
        aria-labelledby="welcome-title"
        aria-modal="true"
        className="modal-card max-w-sm"
        role="dialog"
      >
        <button
          aria-label="Close welcome message"
          className="icon-button absolute right-4 top-4"
          onClick={dismissWelcome}
          type="button"
        >
          <X size={19} />
        </button>
        <p className="eyebrow">Welcome to Uniguess</p>
        <h2
          className="mt-2 text-xl font-semibold tracking-tight text-[#49465b]"
          id="welcome-title"
        >
          Find the hidden campus landmark
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#666276]">
          Guess buildings by tapping their map outlines or searching their
          names. Distance and color clues show how close you are.
        </p>
        <p className="mt-3 rounded-xl bg-[#f3f1f6] p-3 text-sm leading-6 text-[#5b576c]">
          You get <strong>{MAX_MAP_TAPS} free map taps</strong> per puzzle.
          After that, keep guessing by typing building names.
        </p>
        <button
          className="primary-button mt-4 w-full"
          onClick={dismissWelcome}
          type="button"
        >
          Let&apos;s play
        </button>
      </section>
    </div>
  );
}
