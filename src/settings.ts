// Per-key settings for the sample key. Stream Deck stores them as JSON with
// each key on the deck; the settings panel (ui/sample-key.html) edits them.

export type SampleKeySettings = {
  label?: string;
  color?: string;
  on?: boolean;
};

export const DEFAULT_LABEL = "SAMPLE";
export const DEFAULT_COLOR = "#1fd27a";
export const MAX_LABEL_LENGTH = 10;

/** Settings with defaults filled in and bad values replaced, so rendering never fails. */
export function normalizeKeySettings(settings: SampleKeySettings | undefined): Required<SampleKeySettings> {
  const label = typeof settings?.label === "string" ? settings.label.trim().slice(0, MAX_LABEL_LENGTH) : "";
  const color = typeof settings?.color === "string" && /^#[0-9a-f]{6}$/i.test(settings.color) ? settings.color : DEFAULT_COLOR;
  return { label: label || DEFAULT_LABEL, color, on: settings?.on === true };
}
