import { useSyncExternalStore } from "react";

/** Window event that opens the command palette. */
export const OPEN_PALETTE_EVENT = "palette:open";

/** Open the palette from anywhere (e.g. the header search button). */
export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));
}

const subscribeNothing = () => () => {};

/** True on Apple platforms, where the shortcut is ⌘K rather than Ctrl K. */
export function useIsMac(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent),
    () => false,
  );
}
