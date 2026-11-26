/** Fever Rush rules: 45s rounds, per-card timer, combo multipliers 1x/2x/3x/5x. */
export const FEVER_ROUND_SECONDS = 45;
export const FEVER_CARD_SECONDS = 5;
export const FEVER_BASE_POINTS = 10;
export const FEVER_THRESHOLD = 10;

export function feverMultiplier(combo: number): 1 | 2 | 3 | 5 {
  if (combo >= 10) return 5;
  if (combo >= 6) return 3;
  if (combo >= 3) return 2;
  return 1;
}
/** Points for a correct answer given the combo *before* the answer. */
export const feverPoints = (comboBefore: number) => FEVER_BASE_POINTS * feverMultiplier(comboBefore + 1);
export const isFever = (combo: number) => combo >= FEVER_THRESHOLD;
