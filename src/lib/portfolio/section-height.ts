/**
 * Full-page section scroll uses the layout viewport (`window.innerHeight`), not
 * `visualViewport.height`. On iOS Safari, the keyboard shrinks the visual viewport
 * but the layout height stays stable — using the visual height breaks scroll math.
 */
export function getScrollSectionHeightPx(): number {
  return window.innerHeight;
}

/** Canvas / WebGL sizing follows the visible viewport when available. */
export function getRenderViewportSize(): { width: number; height: number } {
  const vv = window.visualViewport;
  return {
    width: vv?.width ?? window.innerWidth,
    height: vv?.height ?? window.innerHeight,
  };
}