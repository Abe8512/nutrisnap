import { endpoint } from "../_shared/http.ts";
import { analyzeMeal, parseImage } from "../_shared/meal.ts";
import { anthropic, deps, model } from "../_shared/runtime.ts";

Deno.serve(endpoint(deps, async (body) => ({
  items: await analyzeMeal(anthropic, model, parseImage((body as { image?: unknown } | null)?.image)),
})));
