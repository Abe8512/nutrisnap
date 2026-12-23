import { describe, expect, it } from 'vitest';
import { energyFromMacros, impossible, macrosAgree, onDay, rescale, total } from '@shared/nutrition';

const chicken = { name: 'Chicken', grams: 150, calories: 248, protein: 46.5, carbs: 0, fat: 5.4 };

describe('nutrition maths', () => {
  it('uses 4/4/9 kcal per gram', () => {
    expect(energyFromMacros({ protein: 10, carbs: 20, fat: 5 })).toBe(165);
  });

  it('accepts a real food and flags calories that do not fit the macros', () => {
    expect(macrosAgree(chicken)).toBe(true);
    expect(macrosAgree({ ...chicken, calories: 600 })).toBe(false);
  });

  it.each([
    ['negative', { ...chicken, fat: -1 }],
    ['not a number', { ...chicken, carbs: NaN }],
    ['weightless', { ...chicken, grams: 0 }],
    ['macros heavier than the food', { ...chicken, protein: 160 }],
    ['denser than fat', { ...chicken, calories: 1500 }],
  ])('rejects an estimate that is %s', (_, p) => expect(impossible(p)).not.toBeNull());

  it('accepts pure oil, the densest food', () => {
    expect(impossible({ name: 'Oil', grams: 14, calories: 124, protein: 0, carbs: 0, fat: 14 })).toBeNull();
  });

  it('rescales everything with weight and ignores a zero starting weight', () => {
    expect(rescale(chicken, 300)).toMatchObject({ grams: 300, calories: 496, protein: 93, fat: 10.8 });
    const empty = { ...chicken, grams: 0 };
    expect(rescale(empty, 100)).toBe(empty);
  });

  it('adds up without floating point noise', () => {
    expect(total([{ ...chicken, fat: 0.1 }, { ...chicken, fat: 0.2 }]).fat).toBe(0.3);
    expect(total([])).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  });

  it('keeps only the chosen calendar day, including dates restored from storage as text', () => {
    const day = new Date(2026, 0, 2, 12);
    const items = [new Date(2026, 0, 2, 0, 1), new Date(2026, 0, 1, 23, 59), new Date(2026, 0, 2, 23).toISOString()].map((timestamp) => ({ timestamp }));
    expect(onDay(items, day)).toHaveLength(2);
  });
});
