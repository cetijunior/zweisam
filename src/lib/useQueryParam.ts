import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
};

/** The whole query ("?type=…"), so switching the language keeps the chosen occasion. */
export function useQuery(): string {
  return useSyncExternalStore(subscribe, () => window.location.search, () => "");
}

/** A query parameter, read in the browser so the page itself can be prebuilt. */
export function useQueryParam(name: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  );
}
