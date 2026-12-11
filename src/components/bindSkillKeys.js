import gsap from "gsap";
import soundEffects from "../utils/soundEffects";
import { skillKeys } from "./skillKeyLayout";

const shortcuts = new Map(skillKeys.map(([key, name]) => [key, name]));
const spring = progress => {
  const decay = 8 * progress;
  return (1 - (1 + decay) * Math.exp(-decay)) / (1 - 9 * Math.exp(-8));
};

export function bindSkillKeys(surface, {
  pickKey, focusedKey, selectKey, drawKey, reduced,
  isWideKey = () => false, clearSelection, ownsSceneEvents = false, selectOnActivation = false,
}) {
  const listeners = new AbortController();
  const { signal } = listeners;
  const inputs = new Map();
  const held = new Map();
  const motions = new Map();
  const virtualReleases = new Set();
  const hoverInput = Symbol();
  let visible = false;

  function move(name, down, instant = false) {
    const state = motions.get(name) ?? { depth: 0 };
    motions.set(name, state);
    const draw = () => drawKey(name, state.depth, down);
    gsap.killTweensOf(state);
    if (reduced || instant) {
      state.depth = Number(down);
      draw();
    } else {
      draw();
      gsap.to(state, {
        depth: Number(down),
        duration: down ? 0.052 : 0.23,
        ease: down ? "power3.out" : spring,
        onUpdate: draw,
      });
    }
  }

  function press(input, name, { pointerType, point, heavy = false } = {}) {
    if (inputs.has(input)) return false;
    inputs.set(input, { name, point });
    const hover = input === hoverInput;
    if (!selectOnActivation || (!hover && !point)) selectKey(name);
    const playPress = () => soundEffects.pressSkillKey({ heavy: heavy || isWideKey(name), pointerType, hover });
    const current = held.get(name);
    if (current) {
      current.count++;
      // A click can start a press the browser blocked when this key was hovered.
      if (!hover && !current.sound?.canRelease && current.timer === null) current.sound = playPress();
    } else {
      move(name, true);
      const keyState = { count: 1, sound: null, timer: null };
      keyState.startSound = () => {
        keyState.timer = null;
        keyState.sound = playPress();
      };
      held.set(name, keyState);
      // Give a finger moving into a scroll time to cancel its contact.
      if (point) keyState.timer = setTimeout(keyState.startSound, 40);
      else keyState.startSound();
    }
    return true;
  }

  function release(input, audible, instant = false) {
    const contact = inputs.get(input);
    if (!contact) return false;
    const { name, point } = contact;
    inputs.delete(input);
    if (selectOnActivation && point && audible) selectKey(name);
    const current = held.get(name);
    if (--current.count === 0) {
      held.delete(name);
      move(name, false, instant);
      const quickTap = current.timer !== null;
      if (quickTap) {
        clearTimeout(current.timer);
        if (audible) current.startSound();
      }
      if (audible) soundEffects.releaseSkillKey(current.sound, quickTap ? 0.05 : 0);
    }
    return true;
  }

  function cancelAll() {
    for (const input of inputs.keys()) release(input, false, true);
    for (const timer of virtualReleases) clearTimeout(timer);
    virtualReleases.clear();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) cancelAll();
  });
  observer.observe(surface);

  const active = () => !document.hidden && !document.querySelector('[aria-modal="true"]');
  const pointerOptions = { capture: ownsSceneEvents, signal };

  surface.addEventListener("pointermove", event => {
    if (ownsSceneEvents) event.stopImmediatePropagation();
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    const canHover = active();
    const name = canHover ? pickKey(event) : undefined;
    if (name === inputs.get(hoverInput)?.name) return;

    release(hoverInput, canHover);
    if (name && !event.buttons) press(hoverInput, name, { pointerType: event.pointerType });
    else if (!held.size) clearSelection?.();
  }, { ...pointerOptions, passive: true });
  surface.addEventListener("pointerleave", () => {
    if (release(hoverInput, active()) && !held.size) clearSelection?.();
  }, pointerOptions);

  surface.addEventListener("pointerdown", event => {
    if (ownsSceneEvents) event.stopImmediatePropagation();
    if (event.button !== 0 || !active()) return;
    const name = pickKey(event);
    const point = event.pointerType === "touch" ? [event.clientX, event.clientY] : null;
    if (!name || !press(event.pointerId, name, { pointerType: event.pointerType, point })) return;
    const target = event.target.closest?.("[data-skill-key]") ?? surface;
    if (event.isTrusted) target.setPointerCapture(event.pointerId);
  }, pointerOptions);
  surface.addEventListener("pointerup", event => {
    if (ownsSceneEvents) event.stopImmediatePropagation();
    release(event.pointerId, true);
  }, pointerOptions);
  for (const type of ["pointercancel", "lostpointercapture"]) {
    surface.addEventListener(type, event => release(event.pointerId, false), { signal });
  }
  window.addEventListener("pointermove", event => {
    const contact = inputs.get(event.pointerId);
    if (!contact?.point || held.get(contact.name).timer === null) return;
    const [x, y] = contact.point;
    if (Math.hypot(event.clientX - x, event.clientY - y) > 8) release(event.pointerId, false);
  }, { capture: true, passive: true, signal });

  const keyId = event => event.code || event.key.toLowerCase();
  window.addEventListener("keydown", event => {
    if (!visible || !active() || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest?.("input,textarea,select,[contenteditable]:not([contenteditable=false])")) return;
    const activation = event.key === "Enter" || event.key === " ";
    const name = activation ? focusedKey(event.target) : shortcuts.get(event.key.toLowerCase());
    if (!name) return;
    event.preventDefault();
    if (ownsSceneEvents) event.stopImmediatePropagation();
    if (!event.repeat) press(keyId(event), name, { heavy: activation });
  }, { capture: true, signal });

  window.addEventListener("keyup", event => {
    if (!release(keyId(event), true)) return;
    if (ownsSceneEvents) event.stopImmediatePropagation();
    if (!held.size) clearSelection?.();
  }, { capture: true, signal });

  // A click from assistive technology can arrive without a pointer or key event.
  surface.addEventListener("click", event => {
    if (event.detail !== 0 || !active()) return;
    const name = focusedKey(event.target);
    if (!name) return;
    const input = Symbol();
    press(input, name);
    const timer = setTimeout(() => {
      virtualReleases.delete(timer);
      release(input, true);
    }, 65);
    virtualReleases.add(timer);
  }, { signal });

  window.addEventListener("blur", cancelAll, { signal });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAll();
  }, { signal });

  return () => {
    listeners.abort();
    observer.disconnect();
    cancelAll();
    for (const [name, state] of motions) {
      gsap.killTweensOf(state);
      drawKey(name, 0, false);
    }
  };
}
