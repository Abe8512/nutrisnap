# NutriSnap

Take a photo of a meal and get its calories, protein, carbs and fat. Check the estimate, save it, and ask an assistant about what you've eaten today.

![NutriSnap's home screen with a sample day](docs/home.png)

The day shown is made-up sample data.

## How it works

```mermaid
flowchart LR
  A[Photo] -->|shrunk in the browser,<br>location data removed| B[analyze-meal<br>Edge Function]
  B -->|image + JSON schema| C[Claude vision]
  C --> D{Checks}
  D -->|impossible| X[Dropped]
  D -->|doubtful| E[Marked for review]
  D -->|plausible| F[Editable estimate]
  E --> F
  F --> G[Food log and daily goals]
  G --> H[nutrition-chat<br>Edge Function]
```

- **Vision model with structured output.** Claude lists each food with its weight, calories, macros, confidence and how it judged the portion. The reply must match a Zod schema.
- **The numbers are checked, not trusted.** Calories are compared with the macros at 4, 4 and 9 kcal per gram. Items whose macros weigh more than the food are dropped, and doubtful ones are flagged.
- **It never fills in a guess.** If the photo has no food or the AI fails, the app says so and you can enter the meal by hand.
- **Weight drives everything.** Correct the grams and the calories and macros rescale.
- **Chat with context.** The assistant gets your goals, the last 12 hours of food and totals worked out in code, so it doesn't do the adding.
- **Keys stay on the server.** Only signed-in users can call the AI functions, and photos and food logs are never written to the logs.

## Built with

TypeScript, React, Vite, Tailwind CSS, shadcn/ui, Supabase Auth and Edge Functions (Deno), the Anthropic SDK, Zod and Vitest.

## Run it

Needs Node 22, the Supabase CLI and Docker.

```bash
npm ci
supabase start                       # prints the local URL and anon key
cp .env.example .env.local           # paste the anon key here
echo "ANTHROPIC_API_KEY=your-key" > supabase/functions/.env
supabase functions serve             # leave running
npm run dev                          # http://localhost:8080, in a second terminal
```

The food log, goals and manual entry work without any of the Supabase setup.

```bash
npm test                             # 31 tests, no API key needed
```

## Limits

- Estimates from one photo can be well off, mostly because portion size and hidden ingredients are hard to see. I haven't measured the accuracy against weighed meals.
- The tests replace the network with fixed replies, so they check the app, not how good the model's estimates are.
- The food log is stored in your browser and doesn't sync between devices.
- This is not medical advice.
