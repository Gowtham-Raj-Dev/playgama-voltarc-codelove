"use client";

import { useCallback, useSyncExternalStore } from "react";

const FAVORITES_KEY = "voltarc:favorites:v1";
const RECENT_KEY = "voltarc:recent:v1";
const SEARCHES_KEY = "voltarc:searches:v1";
const SYNC_EVENT = "voltarc:storage-sync";

const MAX_RECENT_GAMES = 36;
const MAX_RECENT_SEARCHES = 8;
const EMPTY_LIST: string[] = [];

const snapshotCache = new Map<string, { raw: string | null; parsed: string[] }>();

function getSnapshot(key: string): string[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(key);
    const cached = snapshotCache.get(key);
    if (cached && cached.raw === raw) {
      return cached.parsed;
    }
    let parsed: string[] = EMPTY_LIST;
    if (raw) {
      const data = JSON.parse(raw);
      if (Array.isArray(data)) {
        parsed = data.filter((x): x is string => typeof x === "string");
      }
    }
    snapshotCache.set(key, { raw, parsed });
    return parsed;
  } catch {
    return EMPTY_LIST;
  }
}

function getServerSnapshot(): string[] {
  return EMPTY_LIST;
}

function writeStringArray(key: string, list: string[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(list);
    window.localStorage.setItem(key, raw);
    snapshotCache.set(key, { raw, parsed: list });
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key } }));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function subscribeStorage(key: string, onStoreChange: () => void) {
  const onSync = (e: Event) => {
    const detail = (e as CustomEvent<{ key?: string }>).detail;
    if (!detail?.key || detail.key === key) {
      onStoreChange();
    }
  };
  const onNativeStorage = (e: StorageEvent) => {
    if (e.key === key || e.key === null) onStoreChange();
  };
  window.addEventListener(SYNC_EVENT, onSync);
  window.addEventListener("storage", onNativeStorage);
  return () => {
    window.removeEventListener(SYNC_EVENT, onSync);
    window.removeEventListener("storage", onNativeStorage);
  };
}

function useSyncedStorageList(key: string) {
  const subscribe = useCallback(
    (onStoreChange: () => void) => subscribeStorage(key, onStoreChange),
    [key]
  );
  const getClientSnapshot = useCallback(() => getSnapshot(key), [key]);
  const items = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  return { items, hydrated };
}

/** Reactive favorites hook backed by localStorage and synchronized across tabs/components. */
export function useFavorites() {
  const { items: favorites, hydrated } = useSyncedStorageList(FAVORITES_KEY);

  const toggleFavorite = useCallback((slug: string) => {
    const current = getSnapshot(FAVORITES_KEY);
    const exists = current.includes(slug);
    const next = exists ? current.filter((s) => s !== slug) : [slug, ...current];
    writeStringArray(FAVORITES_KEY, next);
    return !exists;
  }, []);

  const isFavorite = useCallback(
    (slug: string) => favorites.includes(slug),
    [favorites]
  );

  const clearFavorites = useCallback(() => {
    writeStringArray(FAVORITES_KEY, []);
  }, []);

  return {
    favorites,
    count: favorites.length,
    hydrated,
    isFavorite,
    toggleFavorite,
    clearFavorites,
  };
}

/** Reactive recently played games hook (deduplicated, ordered most-recent-first). */
export function useRecentlyPlayed() {
  const { items: recentSlugs, hydrated } = useSyncedStorageList(RECENT_KEY);

  const recordPlayed = useCallback((slug: string) => {
    const current = getSnapshot(RECENT_KEY).filter((s) => s !== slug);
    const next = [slug, ...current].slice(0, MAX_RECENT_GAMES);
    writeStringArray(RECENT_KEY, next);
  }, []);

  const clearHistory = useCallback(() => {
    writeStringArray(RECENT_KEY, []);
  }, []);

  return {
    recentSlugs,
    count: recentSlugs.length,
    hydrated,
    recordPlayed,
    clearHistory,
  };
}

/** Reactive recent search queries hook for instant search suggestions. */
export function useRecentSearches() {
  const { items: recentSearches, hydrated } = useSyncedStorageList(SEARCHES_KEY);

  const addSearch = useCallback((query: string) => {
    const q = query.trim();
    if (q.length < 2) return;
    const current = getSnapshot(SEARCHES_KEY).filter(
      (item) => item.toLowerCase() !== q.toLowerCase()
    );
    writeStringArray(SEARCHES_KEY, [q, ...current].slice(0, MAX_RECENT_SEARCHES));
  }, []);

  const clearSearches = useCallback(() => {
    writeStringArray(SEARCHES_KEY, []);
  }, []);

  return {
    recentSearches,
    hydrated,
    addSearch,
    clearSearches,
  };
}
