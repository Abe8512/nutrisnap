// Pure nutrition maths, shared by the Edge Functions and the web app. No imports, so both can load it.

export interface Macros { calories: number; protein: number; carbs: number; fat: number }
export interface Portion extends Macros { name: string; grams: number }

/** Atwater factors: 4 kcal per gram of protein and carbohydrate, 9 per gram of fat. */
export const energyFromMacros = (m: Omit<Macros, "calories">): number =>
  4 * m.protein + 4 * m.carbs + 9 * m.fat;

/**
 * True when the stated calories and the macros can describe the same food.
 * Fibre, sugar alcohols and rounding shift the total, so 20% (at least 30 kcal) is allowed.
 * Alcohol has calories and no macros, so drinks can fail this check and need a person to look.
 */
export function macrosAgree(m: Macros): boolean {
  const gap = Math.abs(energyFromMacros(m) - m.calories);
  return gap <= Math.max(30, 0.2 * m.calories);
}

/** Why an estimate can't be real, or null when it is plausible. */
export function impossible(p: Portion): string | null {
  const values = [p.grams, p.calories, p.protein, p.carbs, p.fat];
  if (values.some((v) => !Number.isFinite(v) || v < 0)) return "negative or missing number";
  if (p.grams === 0) return "no weight";
  if (p.protein + p.carbs + p.fat > p.grams * 1.02) return "macros weigh more than the food";
  if (p.calories > p.grams * 9.1) return "more energy than pure fat";
  return null;
}

/** Changing the weight changes everything else in proportion. */
export function rescale<T extends Portion>(p: T, grams: number): T {
  if (!(p.grams > 0) || !(grams >= 0)) return p;
  const k = grams / p.grams;
  return {
    ...p,
    grams,
    calories: Math.round(p.calories * k),
    protein: round1(p.protein * k),
    carbs: round1(p.carbs * k),
    fat: round1(p.fat * k),
  };
}

export const round1 = (n: number): number => Math.round(n * 10) / 10;

export function total(items: Macros[]): Macros {
  const sum = items.reduce(
    (a, i) => ({
      calories: a.calories + i.calories,
      protein: a.protein + i.protein,
      carbs: a.carbs + i.carbs,
      fat: a.fat + i.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
  return { calories: Math.round(sum.calories), protein: round1(sum.protein), carbs: round1(sum.carbs), fat: round1(sum.fat) };
}

/** Items logged on the same local calendar day as `day`. */
export function onDay<T extends { timestamp: Date | string }>(items: T[], day: Date): T[] {
  return items.filter((i) => new Date(i.timestamp).toDateString() === day.toDateString());
}
