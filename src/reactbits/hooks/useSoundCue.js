import { createContext, useCallback, useContext } from "react";

export const ReactBitsAudioContext = createContext({
  muted: false,
  volume: 0.5,
  play: () => {},
  toggleMute: () => {},
  setVolume: () => {},
});

const useSoundCue = (defaultType = "notification") => {
  const { play: playSound, ...audio } = useContext(ReactBitsAudioContext);
  const play = useCallback((type = defaultType) => playSound(type), [defaultType, playSound]);
  return { ...audio, play };
};

export default useSoundCue;
