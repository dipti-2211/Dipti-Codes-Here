import useSoundCue from "../reactbits/hooks/useSoundCue";

export default function useMilestoneChime() {
  return useSoundCue("rotaryTick").play;
}
