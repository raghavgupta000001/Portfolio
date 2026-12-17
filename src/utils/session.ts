export const SESSION_KEYS = {
  booted: 'raghav_portfolio_booted',
  sound: 'raghav_portfolio_sound',
} as const;

export function readSessionFlag(key: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function writeSessionFlag(key: string, value: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(key, value ? '1' : '0');
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

