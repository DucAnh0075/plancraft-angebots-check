"use client";

import { useSyncExternalStore } from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import type { Locale, Market, ProviderId } from "@/lib/types";

/**
 * Tiny external stores for the persisted UI choices. Storage access is always
 * wrapped in try/catch (private windows, blocked storage).
 */

type Listener = () => void;

function safeGet(kind: "local" | "session", key: string): string | null {
  try {
    const s = kind === "local" ? window.localStorage : window.sessionStorage;
    return s.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(kind: "local" | "session", key: string, value: string) {
  try {
    const s = kind === "local" ? window.localStorage : window.sessionStorage;
    s.setItem(key, value);
  } catch {
    /* ignore */
  }
}

function createStore<T extends string>(
  initial: T,
  load: () => T | null,
  save: (value: T) => void,
) {
  let value: T | null = null;
  const listeners = new Set<Listener>();
  return {
    subscribe(l: Listener) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    getSnapshot(): T {
      if (value === null) value = load() ?? initial;
      return value;
    },
    getServerSnapshot(): T {
      return initial;
    },
    set(next: T) {
      value = next;
      save(next);
      listeners.forEach((l) => l());
    },
  };
}

const localeStore = createStore<Locale>(
  "de",
  () => {
    const v = safeGet("local", STORAGE_KEYS.locale);
    return v === "de" || v === "en" ? v : null;
  },
  (v) => safeSet("local", STORAGE_KEYS.locale, v),
);

const providerStore = createStore<ProviderId>(
  "claude",
  () => {
    const v = safeGet("session", STORAGE_KEYS.provider);
    return v === "claude" || v === "gemini" ? v : null;
  },
  (v) => safeSet("session", STORAGE_KEYS.provider, v),
);

const marketStore = createStore<Market>(
  "DE",
  () => {
    const v = safeGet("session", STORAGE_KEYS.market);
    return v === "DE" || v === "UK" ? v : null;
  },
  (v) => safeSet("session", STORAGE_KEYS.market, v),
);

/** Defaults to Germany whatever the UI language; an explicit choice lasts for the tab. */
export function useMarket(): [Market, (m: Market) => void] {
  const v = useSyncExternalStore(
    marketStore.subscribe,
    marketStore.getSnapshot,
    marketStore.getServerSnapshot,
  );
  return [v, marketStore.set];
}

export function useLocale(): [Locale, (l: Locale) => void] {
  const v = useSyncExternalStore(
    localeStore.subscribe,
    localeStore.getSnapshot,
    localeStore.getServerSnapshot,
  );
  return [v, localeStore.set];
}

export function useProvider(): [ProviderId, (p: ProviderId) => void] {
  const v = useSyncExternalStore(
    providerStore.subscribe,
    providerStore.getSnapshot,
    providerStore.getServerSnapshot,
  );
  return [v, providerStore.set];
}

// API keys: sessionStorage only, never localStorage, never logged.
export function readKey(provider: ProviderId): string | null {
  const v = safeGet("session", STORAGE_KEYS.apiKey(provider));
  return v && v.length > 0 ? v : null;
}

export function writeKey(provider: ProviderId, key: string) {
  safeSet("session", STORAGE_KEYS.apiKey(provider), key);
}

export function removeKey(provider: ProviderId) {
  try {
    window.sessionStorage.removeItem(STORAGE_KEYS.apiKey(provider));
  } catch {
    /* ignore */
  }
}
