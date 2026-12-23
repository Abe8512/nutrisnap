import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Camera, Check, Image, Link2, Loader2, MessagesSquare, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { GlassCard } from './ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAppContext } from '@/context/AppContext';
import { preparePhoto, scanMeal, type ScannedItem } from '@/services/ai';
import { rescale, total } from '@shared/nutrition';

const blank = (): ScannedItem => ({
  name: '', grams: 100, calories: 0, protein: 0, carbs: 0, fat: 0,
  confidence: 'high', basis: 'Entered by hand', needsReview: false,
});

const FIELDS = [
  ['grams', 'Weight (g)'], ['calories', 'Calories'], ['protein', 'Protein (g)'], ['carbs', 'Carbs (g)'], ['fat', 'Fat (g)'],
] as const;

/** Applies on blur or Enter, so half-typed numbers never rescale the portion. */
const NumberField: React.FC<{ id: string; value: number; onCommit: (n: number) => void }> = ({ id, value, onCommit }) => {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const n = Number(draft);
    if (draft !== null && draft.trim() !== '' && n >= 0 && n !== value) onCommit(n);
    setDraft(null);
  };
  return (
    <Input id={id} type="number" min={0} step="any" value={draft ?? value} onChange={(e) => setDraft(e.target.value)}
      onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} />
  );
};

const FoodScanner: React.FC = () => {
  const { addFoodItems } = useAppContext();
  const navigate = useNavigate();
  const libraryInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<string | null>(null);
  const [items, setItems] = useState<ScannedItem[] | null>(null);
  const [scanning, setScanning] = useState(false);
  const [link, setLink] = useState<string | null>(null);

  const reset = () => { setImage(null); setItems(null); setLink(null); };

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setImage(await preparePhoto(file));
      setItems(null);
    } catch {
      toast.error('That file could not be opened as a photo.');
    }
  };

  const scan = async () => {
    if (!image) return;
    setScanning(true);
    try {
      const found = await scanMeal(image);
      if (found.length === 0) toast.info('No food was found in that photo.');
      setItems(found);
    } catch (e) {
      toast.error('Scan failed', { description: e instanceof Error ? e.message : undefined });
    } finally {
      setScanning(false);
    }
  };

  const change = (index: number, patch: Partial<ScannedItem>) =>
    setItems((list) => list!.map((it, i) => {
      if (i !== index) return it;
      // A new weight rescales the whole portion; any other edit is taken as written.
      const next = patch.grams > 0 && it.grams > 0 && it.calories > 0 ? rescale(it, patch.grams) : { ...it, ...patch };
      return { ...next, needsReview: false };
    }));

  const save = () => {
    const ready = items!.filter((i) => i.name.trim());
    if (ready.length === 0) { toast.error('Name at least one food.'); return; }
    addFoodItems(ready.map(({ name, grams, calories, protein, carbs, fat }) => ({ name: name.trim(), grams, calories, protein, carbs, fat })));
    reset();
    navigate('/');
  };

  const sum = items ? total(items) : null;

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-medium mb-2">Scan a meal</h1>
        <p className="text-muted-foreground">Take a photo, check the estimate, then save it.</p>
      </div>

      <GlassCard className="p-6">
        <input ref={libraryInput} type="file" className="hidden" accept="image/*" onChange={pick} aria-label="Choose a photo" />
        <input ref={cameraInput} type="file" className="hidden" accept="image/*" capture="environment" onChange={pick} aria-label="Take a photo" />

        {!image && !items && (
          <>
            <button
              type="button"
              onClick={() => libraryInput.current?.click()}
              className="w-full aspect-video rounded-lg border-2 border-dashed border-muted-foreground/40 flex flex-col items-center justify-center text-muted-foreground mb-4"
            >
              <Image className="h-12 w-12 mb-2 opacity-50" />
              <span className="font-medium">Choose a photo of your food</span>
            </button>
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={() => cameraInput.current?.click()}><Camera className="mr-2 h-4 w-4" />Take photo</Button>
              <Button variant="outline" onClick={() => setLink('')}><Link2 className="mr-2 h-4 w-4" />Use a link</Button>
              <Button variant="outline" onClick={() => setItems([blank()])}><Plus className="mr-2 h-4 w-4" />Enter by hand</Button>
            </div>
            {link !== null && (
              <form className="flex gap-2 mt-4" onSubmit={(e) => { e.preventDefault(); if (link.startsWith('https://')) setImage(link); else toast.error('Use an https link.'); }}>
                <Input autoFocus aria-label="Photo link" placeholder="https://example.com/lunch.jpg" value={link} onChange={(e) => setLink(e.target.value)} />
                <Button type="submit">Use</Button>
              </form>
            )}
          </>
        )}

        {image && (
          <div className="relative mb-4">
            <img src={image} alt="Meal to scan" className="w-full aspect-video object-cover rounded-lg" />
            <Button variant="secondary" size="icon" className="absolute top-2 right-2" onClick={reset} aria-label="Remove photo"><X className="h-4 w-4" /></Button>
          </div>
        )}

        {image && !items && (
          <Button className="w-full" onClick={scan} disabled={scanning}>
            {scanning ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Estimating…</> : <><Camera className="mr-2 h-4 w-4" />Estimate nutrition</>}
          </Button>
        )}

        {items && sum && (
          <div className="space-y-4">
            {items.map((item, i) => (
              <div key={i} className="rounded-lg bg-card border p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Input aria-label="Food name" placeholder="Food name" value={item.name} onChange={(e) => change(i, { name: e.target.value })} className="font-medium" />
                  <Button size="icon" variant="ghost" aria-label={`Remove ${item.name || 'item'}`} onClick={() => setItems(items.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {FIELDS.map(([key, label]) => (
                    <div key={key} className="space-y-1">
                      <Label htmlFor={`${key}-${i}`} className="text-xs">{label}</Label>
                      <NumberField id={`${key}-${i}`} value={item[key]} onCommit={(n) => change(i, { [key]: n })} />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">{item.basis}</p>
                {item.needsReview && (
                  <p className="text-xs flex items-center text-amber-700 dark:text-amber-400"><AlertTriangle className="h-3.5 w-3.5 mr-1.5" />Low certainty, or the calories and macros don't match. Please check.</p>
                )}
              </div>
            ))}
            <div className="flex justify-between items-center text-sm">
              <Button variant="ghost" size="sm" onClick={() => setItems([...items, blank()])}><Plus className="mr-1 h-4 w-4" />Add item</Button>
              <span className="font-medium">{sum.calories} kcal · P {sum.protein} · C {sum.carbs} · F {sum.fat}</span>
            </div>
            <div className="flex gap-3">
              <Button onClick={save} className="flex-1" disabled={items.length === 0}><Check className="mr-2 h-4 w-4" />Save to log</Button>
              <Button variant="outline" onClick={reset} className="flex-1">Cancel</Button>
            </div>
          </div>
        )}
      </GlassCard>

      <Button variant="ghost" className="w-full" onClick={() => navigate('/chat')}><MessagesSquare className="mr-2 h-4 w-4" />Ask about what you've eaten</Button>
    </div>
  );
};

export default FoodScanner;
