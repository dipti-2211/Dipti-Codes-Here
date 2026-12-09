import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function useHeroSequence(section, progress, reduced) {
  useLayoutEffect(() => {
    const root = section.current;
    progress.current.value = 0;
    if (reduced) return;
    const stage = root.querySelector(".cover-stage");
    let timeline;
    const context = gsap.context(() => {
      const pose = { value: 0 };
      timeline = gsap.timeline({ defaults: { ease: "sine.inOut" }, scrollTrigger: {
        trigger: root, start: "top top", end: () => "+=" + (root.offsetHeight - stage.offsetHeight),
        scrub: true, invalidateOnRefresh: true,
      } });
      timeline.to(pose, { value: 1, duration: 1, ease: "none",
        onUpdate: () => { progress.current.value = pose.value; progress.current.invalidate?.(); } }, 0);
      timeline.fromTo(".cover-word", { opacity: 0, yPercent: 14 },
        { opacity: 1, yPercent: 0, duration: .18 }, .30);
      timeline.to(".sculpture-frame", { autoAlpha: 0, duration: .18 }, .31);
      timeline.to(".sculpture-poster", { scale: .93, duration: .30 }, .08);
      timeline.to(".sculpture-shadow", { opacity: 0, scaleX: 1.35, duration: .22 }, .045);
      timeline.to([".cover-foot", ".cover-scroll"], { autoAlpha: 0, duration: .09 }, .84);
      timeline.fromTo(".cover-art", { opacity: 1, yPercent: 0 },
        { opacity: .32, yPercent: -4, duration: .13 }, .87);
      timeline.fromTo(".scroll-meter i", { scaleY: .08 }, { scaleY: 1, duration: 1, ease: "none" }, 0);
      gsap.to(stage, {
        opacity: 0, ease: "sine.inOut",
        scrollTrigger: { trigger: root, start: "bottom bottom", end: "bottom 32%", scrub: true },
      });
    }, root);
    let active = true;
    document.fonts?.ready.then(() => { if (active) timeline.scrollTrigger.refresh(); });
    return () => { active = false; context.revert(); };
  }, [section, progress, reduced]);
}
