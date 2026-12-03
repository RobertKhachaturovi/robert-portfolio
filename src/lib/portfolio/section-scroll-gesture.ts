import { getContactKeyboardSectionLock } from "@/lib/portfolio/contact-keyboard-scroll";
import { scrollToSection } from "@/lib/portfolio/scroll-to-section";

const WHEEL_DELTA_THRESHOLD = 48;
/** Ignore trailing trackpad/mouse momentum events after a section change. */
const WHEEL_STREAM_QUIET_MS = 420;
const TOUCH_SWIPE_MIN_PX = 52;
const SCROLL_SETTLE_TOLERANCE_PX = 6;
const SCROLL_SETTLE_MAX_MS = 2800;

type MountOptions = {
  sectionCount: number;
  getSectionHeight: () => number;
  isActive: () => boolean;
};

function clampSection(index: number, sectionCount: number): number {
  return Math.max(0, Math.min(sectionCount - 1, index));
}

function currentSectionIndex(scrollY: number, sectionH: number, sectionCount: number) {
  if (sectionH <= 0) {
    return 0;
  }
  return clampSection(Math.round(scrollY / sectionH), sectionCount);
}

function canElementScrollFurther(el: HTMLElement, deltaY: number): boolean {
  const style = window.getComputedStyle(el);
  const overflowY = style.overflowY;
  if (overflowY !== "auto" && overflowY !== "scroll" && overflowY !== "overlay") {
    return false;
  }
  if (el.scrollHeight <= el.clientHeight + 1) {
    return false;
  }
  if (deltaY > 0) {
    return el.scrollTop + el.clientHeight < el.scrollHeight - 1;
  }
  if (deltaY < 0) {
    return el.scrollTop > 0;
  }
  return false;
}

function shouldIgnoreForInnerScroll(target: EventTarget | null, deltaY: number): boolean {
  if (!(target instanceof Element)) {
    return false;
  }
  let el: HTMLElement | null =
    target instanceof HTMLElement ? target : target.parentElement;
  while (el && !el.classList.contains("portfolio-root")) {
    if (canElementScrollFurther(el, deltaY)) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

function waitForSectionScrollSettled(
  targetIndex: number,
  getSectionHeight: () => number,
): Promise<void> {
  return new Promise((resolve) => {
    const targetY = targetIndex * getSectionHeight();

    const finish = () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("scrollend", onScrollEnd);
      window.clearTimeout(fallbackTimer);
      resolve();
    };

    const onScroll = () => {
      if (Math.abs(window.scrollY - targetY) <= SCROLL_SETTLE_TOLERANCE_PX) {
        finish();
      }
    };

    const onScrollEnd = () => {
      if (Math.abs(window.scrollY - targetY) <= SCROLL_SETTLE_TOLERANCE_PX) {
        finish();
      }
    };

    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("scrollend", onScrollEnd, { once: true, passive: true });

    const fallbackTimer = window.setTimeout(finish, SCROLL_SETTLE_MAX_MS);
    onScroll();
  });
}

export function mountSectionScrollGestures(options: MountOptions): () => void {
  const { sectionCount, getSectionHeight, isActive } = options;

  let transitionInProgress = false;
  let lastWheelEventAt = 0;
  let wheelAccumulator = 0;
  let touchStartY: number | null = null;
  let touchStartX: number | null = null;
  let committedSectionIndex = 0;
  let externalScrollSyncTimer: number | null = null;

  function waitForWheelStreamQuiet(): Promise<void> {
    return new Promise((resolve) => {
      const tick = () => {
        if (performance.now() - lastWheelEventAt >= WHEEL_STREAM_QUIET_MS) {
          resolve();
          return;
        }
        window.setTimeout(tick, 50);
      };
      tick();
    });
  }

  function syncCommittedSectionFromScroll() {
    if (transitionInProgress || !isActive()) {
      return;
    }
    const sectionH = getSectionHeight();
    if (sectionH <= 0) {
      return;
    }
    committedSectionIndex = currentSectionIndex(
      window.scrollY,
      sectionH,
      sectionCount,
    );
  }

  async function goToAdjacentSection(direction: 1 | -1) {
    if (transitionInProgress || !isActive()) {
      return;
    }
    const sectionH = getSectionHeight();
    if (sectionH <= 0) {
      return;
    }

    const from = committedSectionIndex;
    const to = clampSection(from + direction, sectionCount);
    if (to === from) {
      return;
    }

    transitionInProgress = true;
    wheelAccumulator = 0;
    try {
      scrollToSection(to);
      await waitForSectionScrollSettled(to, getSectionHeight);
      await waitForWheelStreamQuiet();
      committedSectionIndex = to;
    } finally {
      transitionInProgress = false;
      wheelAccumulator = 0;
    }
  }

  const onExternalScrollSettled = () => {
    if (externalScrollSyncTimer !== null) {
      window.clearTimeout(externalScrollSyncTimer);
    }
    externalScrollSyncTimer = window.setTimeout(() => {
      externalScrollSyncTimer = null;
      syncCommittedSectionFromScroll();
    }, 80);
  };

  const onWheel = (event: WheelEvent) => {
    const deltaY = event.deltaY;
    if (!isActive() || Math.abs(deltaY) < 1) {
      return;
    }

    lastWheelEventAt = performance.now();

    if (transitionInProgress) {
      event.preventDefault();
      wheelAccumulator = 0;
      return;
    }
    if (getContactKeyboardSectionLock() !== null) {
      return;
    }
    if (shouldIgnoreForInnerScroll(event.target, deltaY)) {
      return;
    }

    event.preventDefault();

    wheelAccumulator += deltaY;
    if (Math.abs(wheelAccumulator) < WHEEL_DELTA_THRESHOLD) {
      return;
    }

    const direction: 1 | -1 = wheelAccumulator > 0 ? 1 : -1;
    wheelAccumulator = 0;
    void goToAdjacentSection(direction);
  };

  const onTouchStart = (event: TouchEvent) => {
    if (!isActive() || transitionInProgress) {
      return;
    }
    if (event.touches.length !== 1) {
      touchStartY = null;
      touchStartX = null;
      return;
    }
    touchStartY = event.touches[0]!.clientY;
    touchStartX = event.touches[0]!.clientX;
  };

  const onTouchMove = (event: TouchEvent) => {
    if (!isActive() || touchStartY === null) {
      return;
    }
    if (getContactKeyboardSectionLock() !== null) {
      return;
    }
    if (event.touches.length !== 1) {
      return;
    }

    const touch = event.touches[0]!;
    const dy = touchStartY - touch.clientY;
    if (shouldIgnoreForInnerScroll(event.target, dy)) {
      return;
    }

    event.preventDefault();
  };

  const onTouchEnd = (event: TouchEvent) => {
    if (
      !isActive() ||
      transitionInProgress ||
      touchStartY === null ||
      touchStartX === null
    ) {
      return;
    }
    if (getContactKeyboardSectionLock() !== null) {
      touchStartY = null;
      touchStartX = null;
      return;
    }

    const touch = event.changedTouches[0];
    if (!touch) {
      touchStartY = null;
      touchStartX = null;
      return;
    }

    const dy = touchStartY - touch.clientY;
    const dx = touchStartX - touch.clientX;
    touchStartY = null;
    touchStartX = null;

    if (Math.abs(dy) < TOUCH_SWIPE_MIN_PX || Math.abs(dy) < Math.abs(dx) * 1.2) {
      return;
    }
    if (shouldIgnoreForInnerScroll(event.target, dy)) {
      return;
    }

    void goToAdjacentSection(dy > 0 ? 1 : -1);
  };

  const onScrollSync = () => {
    if (!transitionInProgress) {
      onExternalScrollSettled();
    }
  };

  const onVisibilityReturn = () => {
    syncCommittedSectionFromScroll();
  };

  window.addEventListener("wheel", onWheel, { passive: false, capture: true });
  window.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
  window.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
  window.addEventListener("touchend", onTouchEnd, { passive: true, capture: true });
  window.addEventListener("scroll", onScrollSync, { passive: true, capture: true });
  window.addEventListener("scrollend", onScrollSync, { passive: true });
  window.addEventListener("resize", onVisibilityReturn, { passive: true });

  const introPoll = window.setInterval(() => {
    if (isActive()) {
      syncCommittedSectionFromScroll();
      window.clearInterval(introPoll);
    }
  }, 120);

  return () => {
    window.removeEventListener("wheel", onWheel, true);
    window.removeEventListener("touchstart", onTouchStart, true);
    window.removeEventListener("touchmove", onTouchMove, true);
    window.removeEventListener("touchend", onTouchEnd, true);
    window.removeEventListener("scroll", onScrollSync, true);
    window.removeEventListener("scrollend", onScrollSync);
    window.removeEventListener("resize", onVisibilityReturn);
    window.clearInterval(introPoll);
    if (externalScrollSyncTimer !== null) {
      window.clearTimeout(externalScrollSyncTimer);
    }
  };
}