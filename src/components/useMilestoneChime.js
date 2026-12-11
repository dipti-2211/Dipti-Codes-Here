import { useCallback, useEffect, useRef } from "react";
import useSoundCue from "../reactbits/hooks/useSoundCue";

const rotary = "/assets/sounds/rotary-tick.wav";
// The teeth stop at 128 ms. Use the silent tail to unlock the same player.
const silentTail = .15;

export default function useMilestoneChime(section) {
  const { muted, volume: sharedVolume } = useSoundCue();
  const volume = Math.min(sharedVolume, 0.4);
  const player = useRef(null);
  const unlocked = useRef(false);
  const request = useRef(0);

  const play = useCallback((prime = false) => {
    if (muted || volume <= 0 || document.hidden || (prime && unlocked.current)) return;
    if (!player.current) player.current = new Audio(rotary);
    const sound = player.current;
    if (prime && !sound.paused) return;
    if (sound.error) sound.load();
    const id = ++request.current;
    sound.volume = volume;
    sound.currentTime = prime ? silentTail : 0;
    sound.play().then(() => {
      if (request.current !== id) return;
      unlocked.current = true;
    }).catch(() => {
      if (request.current === id) unlocked.current = false;
    });
  }, [muted, volume]);

  useEffect(() => {
    const prime = () => play(true);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) prime();
    }, { rootMargin: "300px" });
    observer.observe(section.current);
    const events = ["pointerdown", "touchend", "click", "keydown"];
    for (const event of events) window.addEventListener(event, prime, { capture: true, passive: true });

    function sync() {
      const sound = player.current;
      if (!sound) return;
      sound.volume = volume;
      if (muted || !volume || document.hidden) {
        ++request.current;
        sound.pause();
      }
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      for (const event of events) window.removeEventListener(event, prime, true);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [section, play, muted, volume]);

  useEffect(() => () => {
    ++request.current;
    player.current?.pause();
    player.current = null;
    unlocked.current = false;
  }, []);

  return useCallback(() => play(), [play]);
}
