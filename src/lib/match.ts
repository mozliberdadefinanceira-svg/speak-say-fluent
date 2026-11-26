/** Match Madness rules: 60s round, 5 pairs on screen, combo + agility bonus. */
export const MATCH_ROUND_SECONDS = 60;
export const MATCH_PAIRS = 5;
export const MATCH_BASE_POINTS = 10;
/** Points for a correct pair: base + 2 per combo step (max +20) + 5 if matched within 2s. */
export function matchPoints(comboBefore: number, ms: number): number {
  return MATCH_BASE_POINTS + Math.min(comboBefore * 2, 20) + (ms <= 2000 ? 5 : 0);
}
