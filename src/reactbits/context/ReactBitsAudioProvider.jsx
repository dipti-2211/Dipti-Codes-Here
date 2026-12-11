import React, { useCallback, useMemo, useState } from "react";
import { ReactBitsAudioContext } from "../hooks/useSoundCue";
import soundEffects from "../../utils/soundEffects";

const typeToSound = {
  notification: "notification",
  success: "notification",
  error: "notification",
  click: "click",
};

const ReactBitsAudioProvider = ({ children }) => {
  const [muted, setMuted] = useState(soundEffects.isMuted);
  const [volume, setVolume] = useState(soundEffects.volume);

  const play = useCallback((type = "notification") => {
    soundEffects.play(typeToSound[type] ?? type);
  }, []);

  const toggleMute = useCallback(() => {
    const next = soundEffects.toggleMute();
    setMuted(next);
    return next;
  }, []);

  const updateVolume = useCallback((nextVolume) => {
    const safeVolume = Math.max(0, Math.min(1, nextVolume));
    soundEffects.setVolume(safeVolume);
    setVolume(soundEffects.volume);
  }, []);

  const value = useMemo(
    () => ({
      muted,
      volume,
      play,
      toggleMute,
      setVolume: updateVolume,
    }),
    [muted, play, updateVolume, volume]
  );

  return (
    <ReactBitsAudioContext.Provider value={value}>
      {children}
    </ReactBitsAudioContext.Provider>
  );
};

export default ReactBitsAudioProvider;
