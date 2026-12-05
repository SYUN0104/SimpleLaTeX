/**
 * Letter of a Ctrl/Cmd keyboard shortcut (lowercase). If e.key is a single Latin letter, use it (its position differs by keyboard layout).
 * In Korean input mode e.key can arrive as 'Process' (composing) or a Hangul jamo (such as U+3134), so only then use the physical key (e.code).
 * ASCII symbols (such as ',' on the KeyM position in AZERTY) are not mapped to the physical key (same rule as prosemirror-keymap).
 * '' if it is not a letter key.
 */
export function shortcutLetter(e: KeyboardEvent): string {
  if (/^[a-z]$/i.test(e.key)) return e.key.toLowerCase();
  const nonAscii = e.key === 'Process' || (e.key.length === 1 && e.key.charCodeAt(0) > 127);
  if (!nonAscii) return '';
  const m = /^Key([A-Z])$/.exec(e.code);
  return m ? m[1].toLowerCase() : '';
}
