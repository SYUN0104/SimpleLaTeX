// Session: open tabs, selected tab, zoom, theme, panel and status bar visibility (stored data in docs/spec.md §8).
import { readItem, SESSION_KEY } from './storage';
import { clampZoom, ZOOM_DEFAULT } from './zoom';

export type Theme = 'system' | 'dark' | 'light';

export interface Session {
  readonly openTabIds: readonly string[];
  readonly activeTabId: string | null;
  readonly zoom: number;
  readonly theme: Theme;
  readonly shortcutPanelOpen: boolean;
  readonly statusBarVisible: boolean;
}

export const SESSION_VERSION = 1;

export const defaultSession: Session = {
  openTabIds: [],
  activeTabId: null,
  zoom: ZOOM_DEFAULT,
  theme: 'system',
  shortcutPanelOpen: false,
  statusBarVisible: true,
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Stored session string → Session. null for broken JSON, a non-object, or a different version.
 * If the version matches, an invalid field falls back to its default on its own; the rest is kept.
 */
export function parseSession(raw: string | null): Session | null {
  if (raw === null || raw === '') return null;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(v) || v.version !== SESSION_VERSION) return null;
  const ids = Array.isArray(v.openTabIds) ? v.openTabIds.filter((x): x is string => typeof x === 'string') : [];
  const theme = v.theme === 'dark' || v.theme === 'light' || v.theme === 'system' ? v.theme : defaultSession.theme;
  return {
    openTabIds: [...new Set(ids)],
    activeTabId: typeof v.activeTabId === 'string' ? v.activeTabId : null,
    zoom: typeof v.zoom === 'number' ? clampZoom(v.zoom) : defaultSession.zoom,
    theme,
    shortcutPanelOpen: typeof v.shortcutPanelOpen === 'boolean' ? v.shortcutPanelOpen : defaultSession.shortcutPanelOpen,
    statusBarVisible: typeof v.statusBarVisible === 'boolean' ? v.statusBarVisible : defaultSession.statusBarVisible,
  };
}

export function serializeSession(s: Session): string {
  return JSON.stringify({ version: SESSION_VERSION, ...s });
}

export function readSession(): Session | null {
  return parseSession(readItem(SESSION_KEY));
}
