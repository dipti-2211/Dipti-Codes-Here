import keySounds from "./keySounds";

const hotData = import.meta.hot?.data;

class SoundEffects {
  constructor() {
    this.sounds = {};
    this.isMuted = hotData?.muted ?? false;
    this.volume = hotData?.volume ?? 0.5;
    this.init();
    keySounds.setVolume(this.volume);
  }

  init() {
    // Preload sound files
    this.loadSound("notification", "/assets/sounds/notification.mp3");
    this.loadSound("click", "/assets/sounds/click.mp3");
  }

  loadSound(name, path) {
    try {
      this.sounds[name] = new Audio(path);
      this.sounds[name].volume = this.volume;
      this.sounds[name].preload = "none";
    } catch (error) {
      console.warn(`Failed to load sound: ${name}`, error);
    }
  }

  play(soundName) {
    if (this.isMuted || this.volume <= 0) return;
    if (soundName === "rotaryTick") {
      keySounds.playRotary();
      return;
    }

    const sound = this.sounds[soundName];
    if (sound) {
      // Clone the audio to allow multiple simultaneous plays
      const soundClone = sound.cloneNode();
      soundClone.volume = this.volume;

      soundClone.play().catch((error) => {
        console.warn(`Failed to play sound: ${soundName}`, error);
      });
    }
  }

  pressSkillKey(heavy, pointerType) {
    if (this.isMuted || this.volume <= 0) return null;
    return keySounds.pressKey(heavy, pointerType);
  }

  releaseSkillKey(press, delay = 0) {
    if (press && !this.isMuted && this.volume > 0) keySounds.releaseKey(press, delay);
  }

  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (hotData) hotData.volume = this.volume;
    keySounds.setVolume(this.volume);
    Object.values(this.sounds).forEach((sound) => {
      if (sound) sound.volume = this.volume;
    });
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (hotData) hotData.muted = this.isMuted;
    if (this.isMuted) keySounds.quiet();
    return this.isMuted;
  }

  playClick() {
    this.play("click");
  }
}

// Create a singleton instance
const soundEffects = new SoundEffects();

export default soundEffects;
