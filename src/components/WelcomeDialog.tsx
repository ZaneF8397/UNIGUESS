"use client";

import { useSyncExternalStore } from "react";
import InfoModal from "@/components/InfoModal";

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
  return isOpen ? <InfoModal onClose={dismissWelcome} /> : null;
}
