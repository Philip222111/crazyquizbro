import type { FormEvent, MouseEvent } from "react";
import { audio, type AudioService } from "./AudioService";
import { cues, type AudioCue } from "./cues";

// Use the semantics of the activated control, never its translated label or
// the icon/text inside it. Only the input of a native label gets a cue.
const controls = [
  "button",
  "a[href]",
  "summary",
  "input[type=checkbox]",
  "input[type=radio]",
  "input[type=submit]",
  "input[type=button]",
  "[role=button]",
  "[role=tab]",
  "[role=switch]",
  "[role=radio]",
].join(",");

function controlCue(control: Element): AudioCue | undefined {
  if (
    control.matches(":disabled") ||
    control.closest(
      '[inert],[aria-disabled="true"],[aria-busy="true"],[data-sound="off"]',
    )
  )
    return;
  const sound = control.closest<HTMLElement>("[data-sound]")?.dataset.sound;
  if (sound && Object.hasOwn(cues, sound)) return sound as AudioCue;
  if (control.tagName === "SUMMARY")
    return control.closest("details")?.open ? "menuClose" : "menuOpen";
  if (control.hasAttribute("aria-expanded"))
    return control.getAttribute("aria-expanded") === "true"
      ? "menuClose"
      : "menuOpen";
  if (control.matches('select,[role="tab"],input[type=radio],[role="radio"]'))
    return "select";
  if (control instanceof HTMLInputElement && control.type === "checkbox")
    return control.checked ? "toggleOn" : "toggleOff";
  if (control.matches('[role="switch"],[aria-pressed]'))
    return control.matches('[aria-checked="true"],[aria-pressed="true"]')
      ? "toggleOff"
      : "toggleOn";
  if (control.matches(".ds-button--danger")) return "back";
  if (control.matches(".ds-button--reward")) return "coin";
  if (control.matches("a[href]")) return "navigate";
  if (control.matches('.ds-button--primary,.ds-button--action,[type="submit"]'))
    return "confirm";
  return "button";
}

// Native clicks cover mouse, touch and keyboard activation. Bubble so callers
// that cancel a drag can stop its click before it reaches this handler.
export function controlSounds(service: AudioService = audio) {
  function play(control: Element | null) {
    const cue = control && controlCue(control);
    if (cue) void service.play(cue);
  }
  return {
    onClick(event: MouseEvent<HTMLElement>) {
      if (!event.nativeEvent.isTrusted || !(event.target instanceof Element))
        return;
      play(event.target.closest(controls));
    },
    onChange(event: FormEvent<HTMLElement>) {
      if (
        event.nativeEvent.isTrusted &&
        event.target instanceof HTMLSelectElement
      )
        play(event.target);
    },
  };
}
