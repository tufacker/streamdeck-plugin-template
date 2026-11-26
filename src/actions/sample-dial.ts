import {
  action,
  SingletonAction,
  type DialDownEvent,
  type DialRotateEvent,
  type TouchTapEvent,
  type WillAppearEvent
} from "@elgato/streamdeck";
import { initialDialState, reset, rotate, toggleDisplay, type DialState } from "../dial-state.js";
import { dialImage } from "../render.js";

/**
 * A Stream Deck + dial: rotate to count, press to reset, tap the touch strip
 * above it to switch the display style. One shared counter for every copy.
 */
@action({ UUID: "io.github.tufacker.streamdeck-template.sample-dial" })
export class SampleDialAction extends SingletonAction {
  #state: DialState = initialDialState;

  override async onWillAppear(event: WillAppearEvent): Promise<void> {
    // The touch-strip layout comes from the manifest (Encoder.layout).
    if (event.action.isDial()) await event.action.setFeedback({ canvas: this.#canvas() });
  }

  override onDialRotate(event: DialRotateEvent): void {
    this.#update(rotate(this.#state, event.payload.ticks));
  }

  override onDialDown(_event: DialDownEvent): void {
    this.#update(reset(this.#state));
  }

  override onTouchTap(_event: TouchTapEvent): void {
    this.#update(toggleDisplay(this.#state));
  }

  #canvas(): string {
    return dialImage("Counter", String(this.#state.value), this.#state.alternate);
  }

  #update(state: DialState): void {
    this.#state = state;
    const canvas = this.#canvas();
    for (const instance of this.actions) {
      if (instance.isDial()) void instance.setFeedback({ canvas });
    }
  }
}
