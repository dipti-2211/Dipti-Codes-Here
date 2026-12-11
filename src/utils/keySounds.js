import rotaryTick from "../assets/sounds/rotary-tick.wav";
import down1 from "../assets/sounds/rainy-75/down-1.wav";
import up1 from "../assets/sounds/rainy-75/up-1.wav";
import down2 from "../assets/sounds/rainy-75/down-2.wav";
import up2 from "../assets/sounds/rainy-75/up-2.wav";
import down3 from "../assets/sounds/rainy-75/down-3.wav";
import up3 from "../assets/sounds/rainy-75/up-3.wav";
import down4 from "../assets/sounds/rainy-75/down-4.wav";
import up4 from "../assets/sounds/rainy-75/up-4.wav";
import down5 from "../assets/sounds/rainy-75/down-5.wav";
import up5 from "../assets/sounds/rainy-75/up-5.wav";
import down6 from "../assets/sounds/rainy-75/down-6.wav";
import up6 from "../assets/sounds/rainy-75/up-6.wav";

const takes = [
  [down1, up1], [down2, up2], [down3, up3],
  [down4, up4], [down5, up5], [down6, up6],
];
const rotaryVolume = 0.4;
const skillVolume = 0.36;

function openAudioContext() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    return AudioContext ? new AudioContext({ latencyHint: "interactive" }) : null;
  } catch {
    return null;
  }
}

function createKeySounds(context) {
  const controller = new AbortController();
  const samples = [];
  const voices = new Set();
  const timeline = context?.createGain();
  const keyboard = context?.createGain();
  const compressor = context?.createDynamicsCompressor();
  const limiter = context?.createWaveShaper();
  let volume = 0.5;
  let rotaryVoice;
  let lastTake;

  if (context) {
    timeline.connect(context.destination);
    // Leave headroom for chords without affecting the separate rotary cue.
    compressor.threshold.value = -12;
    compressor.knee.value = 6;
    compressor.ratio.value = 12;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.085;
    // Keep single strikes linear and soften peaks from large chords.
    limiter.curve = Float32Array.from({ length: 2049 }, (_, index) => {
      const sample = index / 1024 - 1;
      const magnitude = Math.abs(sample);
      return magnitude <= 0.55 ? sample
        : Math.sign(sample) * (0.55 + 0.23 * Math.tanh((magnitude - 0.55) / 0.23));
    });
    limiter.oversample = "2x";
    keyboard.connect(compressor).connect(limiter).connect(context.destination);
  }

  function load(url, bus, cap) {
    const media = new Audio();
    media.preload = "auto";
    media.src = url;
    const sample = { media, bus, cap, buffer: null, nativeVoice: null };
    samples.push(sample);
    if (context) {
      fetch(url, { signal: controller.signal })
        .then(response => {
          if (!response.ok) throw new Error(response.statusText);
          return response.arrayBuffer();
        })
        .then(bytes => context.decodeAudioData(bytes))
        .then(buffer => { sample.buffer = buffer; })
        .catch(() => { /* The preloaded media element can still play. */ });
    }
    return sample;
  }

  const rotary = load(rotaryTick, timeline, rotaryVolume);
  const keys = takes.map(([down, up]) => ({
    down: load(down, keyboard, skillVolume),
    up: load(up, keyboard, skillVolume),
  }));

  function wake() {
    if (!document.hidden && context && context.state !== "closed" && context.state !== "running") {
      context.resume().catch(() => {});
    }
  }

  function track(stop, dispose) {
    const voice = {
      started: false,
      stop() {
        if (!voices.has(voice)) return;
        stop();
        voice.finish();
      },
      finish() {
        if (!voices.delete(voice)) return;
        dispose();
        if (rotaryVoice === voice) rotaryVoice = null;
      },
    };
    voices.add(voice);
    return voice;
  }

  function syncNativeVolumes() {
    let keyVoices = 0;
    for (const voice of voices) {
      if (voice.media && voice.cap === skillVolume) keyVoices++;
    }
    const keyLevel = Math.min(volume, skillVolume, 1.05 / Math.max(1, keyVoices));
    for (const voice of voices) {
      if (voice.media) voice.media.volume = voice.cap === skillVolume ? keyLevel : Math.min(volume, rotaryVolume);
    }
  }

  function play(sample, { delay = 0, rate = 1 } = {}) {
    if (document.hidden) return;
    const activation = navigator.userActivation;
    const activating = context?.state === "suspended" && activation?.isActive;
    if (activation?.hasBeenActive) wake();
    if (sample.buffer && (context.state === "running" || activating)) {
      const source = context.createBufferSource();
      source.buffer = sample.buffer;
      source.playbackRate.value = rate;
      source.connect(sample.bus);
      const voice = track(() => source.stop(), () => source.disconnect());
      source.onended = voice.finish;
      source.start(context.currentTime + delay);
      voice.started = true;
      return voice;
    }

    const media = sample.nativeVoice ? sample.media.cloneNode() : sample.media;
    if (media.error) media.load();
    media.playbackRate = rate;
    media.preservesPitch = false;
    media.currentTime = 0;
    const voice = track(() => media.pause(), () => {
      if (sample.nativeVoice === voice) sample.nativeVoice = null;
      media.onended = media.onerror = null;
      syncNativeVolumes();
    });
    if (media === sample.media) sample.nativeVoice = voice;
    voice.media = media;
    voice.cap = sample.cap;
    syncNativeVolumes();
    media.onended = media.onerror = voice.finish;
    media.play().then(
      () => { voice.started = true; },
      () => {
        voice.started = false;
        voice.finish();
      },
    );
    voice.started = !media.paused;
    return voice;
  }

  function quiet() {
    for (const voice of voices) voice.stop();
  }

  function visibility() {
    if (document.hidden) quiet();
    else if (navigator.userActivation?.hasBeenActive) wake();
  }

  function wakeFromInput(event) {
    if (event.isTrusted) wake();
  }

  for (const event of ["pointerdown", "pointerup", "mousedown", "touchend", "keydown", "click"]) {
    window.addEventListener(event, wakeFromInput, { capture: true, passive: true, signal: controller.signal });
  }
  document.addEventListener("visibilitychange", visibility, { signal: controller.signal });
  window.addEventListener("focus", visibility, { signal: controller.signal });
  window.addEventListener("pageshow", visibility, { signal: controller.signal });
  if (navigator.userActivation?.hasBeenActive) visibility();

  return {
    setVolume(level) {
      volume = level;
      if (timeline) timeline.gain.value = Math.min(level, rotaryVolume);
      if (keyboard) keyboard.gain.value = Math.min(level, skillVolume);
      syncNativeVolumes();
      if (level === 0) quiet();
    },
    playRotary() {
      rotaryVoice?.stop();
      rotaryVoice = play(rotary);
    },
    pressKey({ heavy, pointerType, hover }) {
      const candidates = heavy && Math.random() < 0.72 ? keys.slice(-2) : keys;
      const choices = candidates.filter(take => take !== lastTake);
      const take = choices[Math.floor(Math.random() * choices.length)];
      lastTake = take;
      const rate = heavy ? 0.94 : 1;
      // A fresh touch can unlock audio only once it ends. Keep its press
      // with its release so a canceled touch never queues a sound.
      const awaitingGesture = !hover && pointerType && pointerType !== "mouse"
        && context?.state !== "running" && !navigator.userActivation?.hasBeenActive;
      const down = awaitingGesture ? null : play(take.down, { rate });
      return {
        take,
        rate,
        awaitingGesture,
        get canRelease() { return awaitingGesture || down?.started === true; },
      };
    },
    releaseKey(press, delay) {
      if (!press.canRelease) return;
      const { take, rate, awaitingGesture } = press;
      if (awaitingGesture) play(take.down, { rate });
      play(take.up, { rate, delay: awaitingGesture ? Math.max(delay, 0.055) : delay });
    },
    quiet,
    dispose() {
      controller.abort();
      quiet();
      timeline?.disconnect();
      keyboard?.disconnect();
      compressor?.disconnect();
      limiter?.disconnect();
      for (const { media } of samples) {
        media.removeAttribute("src");
        media.load();
      }
    },
  };
}

// Keep the unlocked context when Vite reloads this dependency through React.
const hotData = import.meta.hot?.data;
hotData?.disposePlayer?.();
const context = hotData?.context ?? openAudioContext();
const keySounds = createKeySounds(context);
if (hotData) {
  hotData.context = context;
  hotData.disposePlayer = keySounds.dispose;
}

export default keySounds;
