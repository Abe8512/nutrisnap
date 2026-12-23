import Anthropic from '@anthropic-ai/sdk';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { answer, ChatRequest } from '../supabase/functions/_shared/chat';
import { endpoint } from '../supabase/functions/_shared/http';
import { analyzeMeal, parseImage } from '../supabase/functions/_shared/meal';

const PHOTO = 'data:image/jpeg;base64,/9j/4AAQ';
const rice = { name: 'Rice', grams: 180, calories: 234, protein: 4.9, carbs: 50.8, fat: 0.5, confidence: 'high', basis: 'Fills a third of a dinner plate' };

/** The real SDK with only the network replaced, so request building and parsing are both exercised. */
function fakeClaude(reply: unknown, { status = 200, stop = 'end_turn' } = {}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sent: { body: Record<string, any>; headers: Headers }[] = [];
  const client = new Anthropic({
    apiKey: 'test',
    maxRetries: 0,
    fetch: async (_url, init) => {
      sent.push({ body: JSON.parse(String(init!.body)), headers: new Headers(init!.headers as HeadersInit) });
      const text = typeof reply === 'string' ? reply : JSON.stringify(reply);
      const body = status === 200
        ? { id: 'msg_1', type: 'message', role: 'assistant', model: 'm', stop_reason: stop, usage: { input_tokens: 1, output_tokens: 1 }, content: [{ type: 'text', text }] }
        : { type: 'error', error: { type: 'error', message: 'secret upstream detail' } };
      return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
    },
  });
  return { client, sent };
}

afterEach(() => vi.restoreAllMocks());

describe('analyze-meal', () => {
  it('sends the photo with a JSON schema and returns the items', async () => {
    const { client, sent } = fakeClaude({ is_food: true, items: [rice] });
    const items = await analyzeMeal(client, 'claude-opus-5-6', parseImage(PHOTO));
    expect(items).toEqual([{ ...rice, needsReview: false }]);
    const { body } = sent[0];
    expect(body.model).toBe('claude-opus-5-6');
    expect(body.messages[0].content[0]).toEqual({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: '/9j/4AAQ' } });
    expect(body.output_config.format.type).toBe('json_schema');
    expect(body.output_config.format.schema.additionalProperties).toBe(false);
  });

  it('drops impossible items and marks doubtful ones for review', async () => {
    const { client } = fakeClaude({ is_food: true, items: [
      { ...rice, name: 'Impossible', protein: 500 },
      { ...rice, name: 'Mismatch', calories: 700 },
      { ...rice, name: 'Unsure', confidence: 'low' },
    ] });
    const items = await analyzeMeal(client, 'm', parseImage(PHOTO));
    expect(items.map((i) => [i.name, i.needsReview])).toEqual([['Mismatch', true], ['Unsure', true]]);
  });

  it('never invents food: no food in the photo means an empty list', async () => {
    const { client } = fakeClaude({ is_food: false, items: [] });
    expect(await analyzeMeal(client, 'm', parseImage(PHOTO))).toEqual([]);
  });

  it.each(['max_tokens', 'schema_enforcement_failed'])('fails when the answer stops with %s', async (stop) => {
    const { client } = fakeClaude({ is_food: true, items: [rice] }, { stop });
    await expect(analyzeMeal(client, 'm', parseImage(PHOTO))).rejects.toThrow('could not be analysed');
  });

  it.each([undefined, '', 'http://example.com/a.jpg', 'data:text/html;base64,AAAA', 'file:///etc/passwd'])('refuses %s as a photo', (v) => {
    expect(() => parseImage(v)).toThrow();
  });
});

describe('nutrition-chat', () => {
  const food = { name: 'Rice', calories: 234, protein: 4.9, carbs: 50.8, fat: 0.5, timestamp: '2026-01-02T12:00:00Z' };
  const request = { messages: [{ role: 'user', content: 'Protein so far?' }], foods: [food, food], goals: { calories: 2000, protein: 120, carbs: 220, fat: 65, diet: [] } };

  it('gives the model computed totals and the conversation', async () => {
    const { client, sent } = fakeClaude('About 9.8 g.');
    expect(await answer(client, 'm', ChatRequest.parse(request))).toBe('About 9.8 g.');
    expect(sent[0].body.system[1].text).toContain('"protein":9.8');
    expect(sent[0].body.messages).toEqual(request.messages);
  });

  it('drops a leading assistant message, which the API would reject', async () => {
    const { client, sent } = fakeClaude('ok');
    await answer(client, 'm', ChatRequest.parse({ ...request, messages: [{ role: 'assistant', content: 'Hi' }, ...request.messages] }));
    expect(sent[0].body.messages[0].role).toBe('user');
  });

  it('reports a refusal instead of returning an empty reply', async () => {
    const { client } = fakeClaude('', { stop: 'refusal' });
    await expect(answer(client, 'm', ChatRequest.parse(request))).rejects.toThrow("can't answer");
  });

  it('rejects oversized or malformed input', () => {
    expect(ChatRequest.safeParse({ ...request, messages: [] }).success).toBe(false);
    expect(ChatRequest.safeParse({ ...request, foods: [{ ...food, calories: -5 }] }).success).toBe(false);
  });
});

describe('endpoint', () => {
  const deps = { allowedOrigin: 'https://app.example', userId: async (a: string) => (a === 'Bearer good' ? 'u1' : null) };
  const post = (auth: string, body = '{}') => new Request('http://f', { method: 'POST', headers: { Authorization: auth }, body });

  it('refuses callers who are not signed in, before any work is done', async () => {
    const run = vi.fn();
    expect((await endpoint(deps, run)(post('Bearer anon'))).status).toBe(401);
    expect(run).not.toHaveBeenCalled();
  });

  it('answers the browser preflight and valid calls', async () => {
    const handler = endpoint(deps, async (b) => ({ got: b }));
    expect((await handler(new Request('http://f', { method: 'OPTIONS' }))).headers.get('Access-Control-Allow-Origin')).toBe('https://app.example');
    expect(await (await handler(post('Bearer good', '{"a":1}'))).json()).toEqual({ got: { a: 1 } });
    expect((await handler(post('Bearer good', 'nope'))).status).toBe(400);
  });

  it.each([[429, 429], [500, 502], [401, 502], [400, 400]])('turns an upstream %i into %i without leaking its text', async (up, out) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { client } = fakeClaude('', { status: up });
    const res = await endpoint(deps, async () => analyzeMeal(client, 'm', parseImage(PHOTO)))(post('Bearer good'));
    expect(res.status).toBe(out);
    expect(await res.text()).not.toContain('secret');
  });
});
