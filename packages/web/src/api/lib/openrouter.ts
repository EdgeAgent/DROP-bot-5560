const OR_URL = "https://openrouter.ai/api/v1/chat/completions";

export type ORMessage = { role: "system" | "user" | "assistant"; content: string };

export function model() {
  return process.env.OPENROUTER_MODEL || "nvidia/nemotron-3-super-120b-a12b:free";
}

/** Strip <think>...</think> reasoning blocks some Nemotron variants emit. */
export function stripReasoning(text: string): string {
  let t = text.replace(/<think>[\s\S]*?<\/think>/gi, "");
  // some models leave an unclosed think block — drop everything before a closing tag
  t = t.replace(/^[\s\S]*?<\/think>/i, "");
  return t.trim();
}

/** Non-streaming call. Returns assistant text (reasoning stripped) with simple retry. */
export async function chat(messages: ORMessage[], opts: { maxTokens?: number; temperature?: number } = {}): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("OPENROUTER_API_KEY not configured");
  let lastErr = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(OR_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://dropbot.app",
          "X-Title": "Dropbot",
        },
        body: JSON.stringify({
          model: model(),
          messages,
          max_tokens: opts.maxTokens ?? 600,
          temperature: opts.temperature ?? 0.6,
        }),
      });
      if (!res.ok) {
        lastErr = `OpenRouter ${res.status}: ${await res.text()}`;
        if (res.status === 429 || res.status >= 500) {
          await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
          continue;
        }
        throw new Error(lastErr);
      }
      const data: any = await res.json();
      const raw = data?.choices?.[0]?.message?.content ?? "";
      return stripReasoning(raw);
    } catch (e: any) {
      lastErr = e?.message || String(e);
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
    }
  }
  throw new Error(lastErr || "OpenRouter request failed");
}

/** Streaming call → yields incremental text deltas (reasoning filtered live). */
export async function* chatStream(
  messages: ORMessage[],
  opts: { maxTokens?: number; temperature?: number } = {}
): AsyncGenerator<string> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("OPENROUTER_API_KEY not configured");
  const res = await fetch(OR_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://dropbot.app",
      "X-Title": "Dropbot",
    },
    body: JSON.stringify({
      model: model(),
      messages,
      max_tokens: opts.maxTokens ?? 1200,
      temperature: opts.temperature ?? 0.5,
      stream: true,
    }),
  });
  if (!res.ok || !res.body) throw new Error(`OpenRouter ${res.status}: ${await res.text()}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let inThink = false;
  let fullSeen = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      const l = line.trim();
      if (!l.startsWith("data:")) continue;
      const payload = l.slice(5).trim();
      if (payload === "[DONE]") return;
      try {
        const json = JSON.parse(payload);
        let delta: string = json?.choices?.[0]?.delta?.content ?? "";
        if (!delta) continue;
        fullSeen += delta;
        // live <think> filtering
        let out = "";
        for (const ch of delta) {
          out += ch;
        }
        // simpler: recompute clean tail
        if (fullSeen.includes("<think>") && !fullSeen.includes("</think>")) {
          inThink = true;
          continue;
        }
        if (inThink) {
          if (fullSeen.includes("</think>")) {
            inThink = false;
            const after = fullSeen.split("</think>").pop() || "";
            if (after) yield after;
          }
          continue;
        }
        yield delta;
      } catch {
        // ignore malformed chunk
      }
    }
  }
}
