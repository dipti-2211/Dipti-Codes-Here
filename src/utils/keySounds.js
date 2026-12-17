import rotaryTick from "../assets/sounds/rotary-tick.wav?inline";
import down1 from "../assets/sounds/rainy-75/down-1.wav?inline";
import up1 from "../assets/sounds/rainy-75/up-1.wav?inline";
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
  const activationListeners = new Set();
  const timeline = context?.createGain();
  const keyboard = context?.createGain();
  const compressor = context?.createDynamicsCompressor();
  const limiter = context?.createWaveShaper();
  let rotaryVoice;
  let lastTake;
  let needsHoverActivation = false;

  if (context) {
    timeline.gain.value = rotaryVolume;
    keyboard.gain.value = skillVolume;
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
    // Keep the inline cues ready for native playback. Fetch external WAVs
    // once via Web Audio, falling back to native loading if decoding fails.
    media.preload = !context || url.startsWith("data:") ? "auto" : "none";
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
        .catch(() => {
          if (!controller.signal.aborted) media.preload = "auto";
        });
    }
    return sample;
  }

  const rotary = load(rotaryTick, timeline, rotaryVolume);
  const loadTake = ([down, up]) => ({
    down: load(down, keyboard, skillVolume),
    up: load(up, keyboard, skillVolume),
  });
  const keys = [loadTake(takes[0])];

  function setHoverActivationRequired(required) {
    if (required === needsHoverActivation) return;
    needsHoverActivation = required;
    for (const listener of activationListeners) listener();
  }

  function wake() {
    if (!document.hidden && context && context.state !== "closed" && context.state !== "running") {
      context.resume().then(() => setHoverActivationRequired(false), () => {});
    }
  }

  function canPlayBuffer() {
    return context?.state === "running" ||
      (context?.state === "suspended" && navigator.userActivation?.isActive);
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
    const keyLevel = Math.min(skillVolume, 1.05 / Math.max(1, keyVoices));
    for (const voice of voices) {
      if (voice.media) voice.media.volume = voice.cap === skillVolume ? keyLevel : rotaryVolume;
    }
  }

  function play(sample, { delay = 0, rate = 1, hover = false } = {}) {
    if (document.hidden) return;
    if (navigator.userActivation?.hasBeenActive) wake();
    if (sample.buffer && canPlayBuffer()) {
      const source = context.createBufferSource();
      source.buffer = sample.buffer;
      source.playbackRate.value = rate;
      source.connect(sample.bus);
      const voice = track(() => source.stop(), () => source.disconnect());
      source.onended = voice.finish;
      source.start(context.currentTime + delay);
      voice.started = true;
      if (context.state === "running") setHoverActivationRequired(false);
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
      () => {
        voice.started = true;
        setHoverActivationRequired(false);
      },
      error => {
        voice.started = false;
        voice.finish();
        if (hover && error.name === "NotAllowedError" && !navigator.userActivation?.hasBeenActive) {
          setHoverActivationRequired(true);
        }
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
    // Wait for the main bundle before competing with it for bandwidth.
    loadKeyVariations() {
      if (keys.length === 1) keys.push(...takes.slice(1).map(loadTake));
    },
    hoverNeedsActivation: () => needsHoverActivation,
    subscribeToActivation(listener) {
      activationListeners.add(listener);
      return () => activationListeners.delete(listener);
    },
    playRotary() {
      rotaryVoice?.stop();
      rotaryVoice = play(rotary);
    },
    pressKey({ heavy, pointerType, hover }) {
      const buffered = canPlayBuffer();
      const ready = sample => (buffered && sample.buffer) ||
        sample.media.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA;
      const available = keys.filter(({ down, up }) => ready(down) && ready(up));
      const deeper = heavy ? keys.slice(-2).filter(take => available.includes(take)) : [];
      const preferred = deeper.length && Math.random() < 0.72 ? deeper : available;
      const different = preferred.filter(take => take !== lastTake);
      const choices = different.length ? different : preferred;
      // The first pair is included with the page and needs no further request.
      const take = choices[Math.floor(Math.random() * choices.length)] ?? keys[0];
      lastTake = take;
      const rate = heavy ? 0.94 : 1;
      // A fresh touch can unlock audio only once it ends. Keep its press
      // with its release so a canceled touch never queues a sound.
      const awaitingGesture = !hover && pointerType && pointerType !== "mouse"
        && context?.state !== "running" && !navigator.userActivation?.hasBeenActive;
      const down = awaitingGesture ? null : play(take.down, { rate, hover });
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
