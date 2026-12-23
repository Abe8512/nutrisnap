import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@supabase/supabase-js";
import type { Deps } from "./http.ts";

export const anthropic = new Anthropic({ apiKey: Deno.env.get("ANTHROPIC_API_KEY") });
export const model = Deno.env.get("ANTHROPIC_MODEL") ?? "claude-opus-5-6";

export const deps: Deps = {
  allowedOrigin: Deno.env.get("ALLOWED_ORIGIN") ?? "http://localhost:8080",
  async userId(authorization) {
    const token = authorization.replace(/^Bearer /, "");
    if (!token) return null;
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
    const { data } = await supabase.auth.getUser(token);
    return data.user?.id ?? null;
  },
};
