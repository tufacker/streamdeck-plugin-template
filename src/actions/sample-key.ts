import {
  action,
  SingletonAction,
  type DidReceiveSettingsEvent,
  type KeyAction,
  type KeyDownEvent,
  type WillAppearEvent
} from "@elgato/streamdeck";
import { keyImage } from "../render.js";
import { normalizeKeySettings, type SampleKeySettings } from "../settings.js";

const OFF_COLOR = "#25313a";

/**
 * A key that toggles on and off. Each key keeps its own label, colour and
 * on/off state in its settings, so two copies on the deck are independent and
 * the state survives restarts.
 */
@action({ UUID: "io.github.tufacker.streamdeck-template.sample-key" })
export class SampleKeyAction extends SingletonAction<SampleKeySettings> {
  override async onWillAppear(event: WillAppearEvent<SampleKeySettings>): Promise<void> {
    if (event.action.isKey()) await render(event.action, event.payload.settings);
  }

  override async onKeyDown(event: KeyDownEvent<SampleKeySettings>): Promise<void> {
    // Save only the change, so unset fields keep falling back to the defaults.
    const next = { ...event.payload.settings, on: !normalizeKeySettings(event.payload.settings).on };
    await event.action.setSettings(next);
    await render(event.action, next);
  }

  // Fires when the settings panel changes this key's settings.
  override async onDidReceiveSettings(event: DidReceiveSettingsEvent<SampleKeySettings>): Promise<void> {
    if (event.action.isKey()) await render(event.action, event.payload.settings);
  }
}

async function render(key: KeyAction<SampleKeySettings>, raw: SampleKeySettings): Promise<void> {
  const settings = normalizeKeySettings(raw);
  await key.setImage(keyImage(settings.label, settings.on ? "ON" : "OFF", settings.on ? settings.color : OFF_COLOR));
}
