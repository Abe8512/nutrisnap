import { FoodItem } from './types';

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000);

/** A made-up day, so the dashboard and chat can be tried without scanning anything. */
export const sampleFoods = (): FoodItem[] => [
  { id: 's1', name: 'Grilled chicken breast', grams: 150, calories: 248, protein: 46.5, carbs: 0, fat: 5.4, timestamp: hoursAgo(0.5) },
  { id: 's2', name: 'Cooked white rice', grams: 180, calories: 234, protein: 4.9, carbs: 50.8, fat: 0.5, timestamp: hoursAgo(0.5) },
  { id: 's3', name: 'Broccoli', grams: 90, calories: 31, protein: 2.5, carbs: 6, fat: 0.3, timestamp: hoursAgo(0.5) },
  { id: 's4', name: 'Greek yogurt', grams: 200, calories: 146, protein: 20, carbs: 7.8, fat: 3.8, timestamp: hoursAgo(3) },
  { id: 's5', name: 'Almonds', grams: 28, calories: 162, protein: 5.9, carbs: 6, fat: 14, timestamp: hoursAgo(3) },
];
