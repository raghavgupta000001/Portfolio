export const MOBILE_3D_BREAKPOINT = 768;

/**
 * Checks whether the current browser context can initialize a WebGL context.
 */
export function supportsWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl && typeof WebGLRenderingContext !== 'undefined');
  } catch {
    return false;
  }
}

export function isSmallViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < MOBILE_3D_BREAKPOINT;
}

