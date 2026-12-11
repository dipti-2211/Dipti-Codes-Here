import { useCallback, useEffect, useRef } from "react";
import useSoundCue from "../reactbits/hooks/useSoundCue";

// Give each layer its own attack, decay and place in the stereo field.
function note(ctx, mix, start, hz, peak, attack, length, pan = 0, wave = "sine") {
  const tone = ctx.createOscillator();
  const level = ctx.createGain();
  const position = ctx.createStereoPanner();
  tone.type = wave;
  tone.frequency.value = hz;
  position.pan.value = pan;
  level.gain.setValueAtTime(0, start);
  level.gain.linearRampToValueAtTime(peak, start + attack);
  level.gain.exponentialRampToValueAtTime(.00001, start + length);
  tone.connect(level).connect(position).connect(mix);
  tone.onended = () => { tone.disconnect(); level.disconnect(); position.disconnect(); };
  tone.start(start);
  tone.stop(start + length);
}

function playEntrance(ctx, mix, start) {
  // A breath gathers around the chord, then opens into the low piano-like strike.
  const length = .94;
  const air = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const samples = air.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const breath = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const level = ctx.createGain();
  breath.buffer = air;
  filter.type = "bandpass";
  filter.Q.value = .75;
  filter.frequency.setValueAtTime(420, start);
  filter.frequency.exponentialRampToValueAtTime(2300, start + .64);
  level.gain.setValueAtTime(.0001, start);
  level.gain.exponentialRampToValueAtTime(.10, start + .60);
  level.gain.exponentialRampToValueAtTime(.0001, start + length);
  breath.connect(filter).connect(level).connect(mix);
  breath.onended = () => { breath.disconnect(); filter.disconnect(); level.disconnect(); };
  breath.start(start);

  note(ctx, mix, start,       146.83, .12,  .55, 1.85, -.3, "triangle");
  note(ctx, mix, start + .08, 220,    .085, .51, 1.8,   .35);
  note(ctx, mix, start + .18, 349.23, .065, .42, 1.65, -.48);
  const strike = start + .62;
  note(ctx, mix, strike,       73.42, .34, .025, 1.62);
  note(ctx, mix, strike,      146.83, .12, .012, 1.20, 0, "triangle");
  note(ctx, mix, strike + .03, 659.25, .10, .013, 1.10, -.34);
  note(ctx, mix, strike + .25, 880,    .05, .035, 1.55,  .48);
  note(ctx, mix, strike + .52, 659.25, .024,.06,  1.55,  .30);
}

export default function useMilestoneChime(heading) {
  const { muted, volume } = useSoundCue();
  const audio = useRef(null);
  const playedEntrance = useRef(false);
  const nextCue = useRef(0);

  const getAudio = useCallback(() => {
    if (!audio.current) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return null;
      const ctx = new Audio();
      const mix = ctx.createGain();
      mix.connect(ctx.destination);
      audio.current = { ctx, mix };
    }
    return audio.current;
  }, []);

  useEffect(() => {
    const title = heading.current;
    let active = true;

    function enter() {
      if (!active || playedEntrance.current || muted || !volume || document.hidden) return;
      const rect = title.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      if (center <= 0 || center >= innerHeight) return;
      const sound = getAudio();
      if (sound?.ctx.state !== "running") return;
      playedEntrance.current = true;
      sound.mix.gain.value = volume;
      playEntrance(sound.ctx, sound.mix, sound.ctx.currentTime);
      nextCue.current = sound.ctx.currentTime + 2.7;
    }

    function unlock() {
      if (muted || !volume || document.hidden) return;
      const sound = getAudio();
      if (!sound) return;
      if (sound.ctx.state === "running") enter();
      else sound.ctx.resume().then(enter).catch(() => {});
    }

    function syncVolume() {
      const sound = audio.current;
      if (sound) sound.mix.gain.setTargetAtTime(document.hidden || muted ? 0 : volume, sound.ctx.currentTime, .015);
    }

    syncVolume();
    const observer = new IntersectionObserver(enter, { threshold: [.5, 1] });
    observer.observe(title);
    if (navigator.userActivation?.hasBeenActive) unlock();
    const events = ["pointerdown", "touchend", "click", "keydown"];
    for (const event of events) window.addEventListener(event, unlock, { capture: true, passive: true });
    document.addEventListener("visibilitychange", syncVolume);
    return () => {
      active = false;
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncVolume);
      for (const event of events) window.removeEventListener(event, unlock, true);
    };
  }, [heading, getAudio, muted, volume]);

  useEffect(() => () => {
    if (audio.current) {
      audio.current.ctx.close().catch(() => {});
      audio.current = null;
    }
  }, []);

  return useCallback(() => {
    if (muted || !volume || document.hidden) return;
    const sound = getAudio();
    if (sound?.ctx.state !== "running") return;
    const { ctx, mix } = sound;
    const now = ctx.currentTime;
    if (now < nextCue.current) return;
    nextCue.current = now + .55;
    mix.gain.value = volume;
    note(ctx, mix, now,       440,    .11,  .012, .50, -.18);
    note(ctx, mix, now + .04, 659.25, .042, .024, .49,  .24);
  }, [getAudio, muted, volume]);
}
