/** While a Contact form field is focused, pin the scroll-driven section index. */
let lockedSectionIndex: number | null = null;

/**
 * How far upward (from the Contact section top) document scroll may move before
 * the lock is cleared. Touch/wheel navigation changes `scrollY`; iOS keyboard
 * quirks stay within a smaller band and do not use `innerHeight` shrink alone.
 */
const SCROLL_RELEASE_UPWARD_FRACTION = 0.2;

export function setContactKeyboardSectionLock(index: number | null): void {
  lockedSectionIndex = index;
}

export function getContactKeyboardSectionLock(): number | null {
  return lockedSectionIndex;
}

export function releaseContactKeyboardLockIfScrolledAway(
  scrollY: number,
  sectionHeightPx: number,
  contactSectionIndex: number,
): void {
  if (lockedSectionIndex === null || sectionHeightPx <= 0) {
    return;
  }
  const contactTop = contactSectionIndex * sectionHeightPx;
  const scrolledUpPx = contactTop - scrollY;
  if (scrolledUpPx > sectionHeightPx * SCROLL_RELEASE_UPWARD_FRACTION) {
    lockedSectionIndex = null;
  }
}