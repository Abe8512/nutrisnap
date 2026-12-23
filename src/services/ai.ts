import { FunctionsHttpError } from '@supabase/supabase-js';
import { isConfigured, supabase } from '@/integrations/supabase/client';
import type { ChatMessage, FoodItem, UserPreferences } from '@/utils/types';
import type { Portion } from '@shared/nutrition';

export interface ScannedItem extends Portion {
  confidence: 'high' | 'medium' | 'low';
  basis: string;
  needsReview: boolean;
}

async function call<T>(name: string, body: unknown): Promise<T> {
  if (!isConfigured) throw new Error('Supabase is not set up yet. See .env.example.');
  const { data, error } = await supabase.functions.invoke(name, { body: body as Record<string, unknown> });
  if (error instanceof FunctionsHttpError) {
    const detail = await error.context.json().catch(() => null);
    throw new Error(detail?.error ?? 'The request failed. Try again.');
  }
  if (error) throw new Error('Could not reach the server.');
  return data as T;
}

export const scanMeal = async (image: string): Promise<ScannedItem[]> =>
  (await call<{ items: ScannedItem[] }>('analyze-meal', { image })).items;

export const askAssistant = async (messages: ChatMessage[], foods: FoodItem[], p: UserPreferences): Promise<string> =>
  (await call<{ reply: string }>('nutrition-chat', {
    messages: messages.slice(-20).map(({ role, content }) => ({ role, content })),
    foods: foods.slice(0, 100).map(({ name, calories, protein, carbs, fat, timestamp }) =>
      ({ name, calories, protein, carbs, fat, timestamp: new Date(timestamp).toISOString() })),
    goals: { calories: p.calorieGoal, protein: p.proteinGoal, carbs: p.carbsGoal, fat: p.fatGoal, diet: p.dietaryPreferences },
  })).reply;

/** Shrinks a photo in the browser before upload. Redrawing it also drops EXIF data such as GPS location. */
export async function preparePhoto(file: File, maxEdge = 1568): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.85);
}
