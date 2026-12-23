import Anthropic from "@anthropic-ai/sdk";
import { UserError } from "./meal.ts";

export interface Deps {
  /** The signed-in user's id, or null. The public anon key on its own is not a user. */
  userId: (authorization: string) => Promise<string | null>;
  allowedOrigin: string;
}

/** Wraps a JSON handler with CORS, sign-in and error handling. */
export function endpoint(deps: Deps, run: (body: unknown) => Promise<unknown>) {
  const headers = {
    "Access-Control-Allow-Origin": deps.allowedOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Content-Type": "application/json",
  };
  const send = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });

  return async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") return new Response(null, { headers });
    if (req.method !== "POST") return send(405, { error: "Use POST." });
    try {
      if (!(await deps.userId(req.headers.get("Authorization") ?? ""))) return send(401, { error: "Sign in first." });
      let body: unknown;
      try { body = await req.json(); } catch { throw new UserError("The request was not valid JSON."); }
      return send(200, await run(body));
    } catch (e) {
      if (e instanceof UserError) return send(e.status, { error: e.message });
      if (e instanceof Anthropic.RateLimitError) return send(429, { error: "Too many requests. Try again in a minute." });
      if (e instanceof Anthropic.BadRequestError) {
        console.error("rejected request", e.requestID);
        return send(400, { error: "That photo or message could not be read." });
      }
      // Never log photos, food logs or messages: they are health data.
      console.error("request failed", e instanceof Error ? e.name : "unknown");
      return send(502, { error: "The AI service is unavailable. Try again shortly." });
    }
  };
}
