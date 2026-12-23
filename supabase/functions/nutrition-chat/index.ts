import { answer, ChatRequest } from "../_shared/chat.ts";
import { endpoint } from "../_shared/http.ts";
import { UserError } from "../_shared/meal.ts";
import { anthropic, deps, model } from "../_shared/runtime.ts";

Deno.serve(endpoint(deps, async (body) => {
  const parsed = ChatRequest.safeParse(body);
  if (!parsed.success) throw new UserError("The message was not in the expected format.");
  return { reply: await answer(anthropic, model, parsed.data) };
}));
