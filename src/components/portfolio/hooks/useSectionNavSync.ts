import { useEffect, useRef, useState, type RefObject } from "react";

export function useSectionNavSync(
  dotRefs: RefObject<(HTMLButtonElement | null)[]>,
  navRef: RefObject<HTMLElement | null>,
) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [labelY, setLabelY] = useState(0);
  const [lineBurst, setLineBurst] = useState(0);
  const [lineDir, setLineDir] = useState<"up" | "down">("down");
  const prevActiveRef = useRef(0);

  useEffect(() => {
    const prev = prevActiveRef.current;
    if (prev === activeIndex) {
      return;
    }
    setLineDir(activeIndex > prev ? "down" : "up");
    setLineBurst((n) => n + 1);
    prevActiveRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    let raf = 0;
    let lastActive = -1;
    let lastLabelY = Number.NaN;

    const sync = () => {
      const dots = dotRefs.current;
      let nextActive = 0;
      for (let index = 0; index < dots.length; index++) {
        if (dots[index]?.classList.contains("on")) {
          nextActive = index;
        }
      }

      if (nextActive !== lastActive) {
        lastActive = nextActive;
        setActiveIndex(nextActive);
      }

      const nav = navRef.current;
      const activeDot = dots[nextActive];
      if (nav && activeDot) {
        const navRect = nav.getBoundingClientRect();
        const dotRect = activeDot.getBoundingClientRect();
        const nextLabelY = dotRect.top + dotRect.height / 2 - navRect.top;
        if (
          Number.isNaN(lastLabelY) ||
          Math.abs(nextLabelY - lastLabelY) > 0.25
        ) {
          lastLabelY = nextLabelY;
          setLabelY(nextLabelY);
        }
      }

      raf = requestAnimationFrame(sync);
    };

    raf = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(raf);
  }, [dotRefs, navRef]);

  return { activeIndex, labelY, lineBurst, lineDir };
}