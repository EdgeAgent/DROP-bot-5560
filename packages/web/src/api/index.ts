import { Hono } from 'hono';
import { cors } from "hono/cors";
import { eq, desc } from "drizzle-orm";
import { db } from "./database";
import * as schema from "./database/schema";
import { chat, chatStream, model } from "./lib/openrouter";
import { buildWidget, type WidgetConfig } from "./lib/widget";
import { autumnHandler } from "autumn-js/hono";

function publicBase(c: any): string {
  const env = process.env.WEBSITE_URL;
  if (env) return env.replace(/\/$/, "");
  const url = new URL(c.req.url);
  return `${url.protocol}//${url.host}`;
}

const app = new Hono()
  .basePath('api')
  .use(cors({ origin: (origin) => origin ?? "*", credentials: true, exposeHeaders: ["set-auth-token"] }))
  .get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }, 200))
  .get('/health', (c) => c.json({ status: 'ok' }, 200))
  .get('/model', (c) => c.json({ model: model() }, 200))

  // ---- AI: craft / improve a system prompt for a bot (used by "Enhance" button) ----
  .post('/enhance-prompt', async (c) => {
    const { botType, company, draft } = await c.req.json();
    try {
      const reply = await chat([
        { role: "system", content: "You are an expert at writing concise, effective system prompts for customer-facing chatbots. Output ONLY the improved system prompt text — no preamble, no quotes, no markdown. Keep it under 120 words. Use {company} as a placeholder for the company name." },
        { role: "user", content: `Write a strong system prompt for a "${botType}" chatbot for the company "${company || "{company}"}".${draft ? ` Improve on this draft: """${draft}"""` : ""}` },
      ], { maxTokens: 400, temperature: 0.7 });
      return c.json({ prompt: reply.replace(/^["']|["']$/g, "").trim() }, 200);
    } catch (e: any) {
      return c.json({ error: e?.message || "enhance failed" }, 500);
    }
  })

  // ---- Live preview chat (used inside the tool) ----
  .post('/preview-chat', async (c) => {
    const { system, messages, maxTokens } = await c.req.json();
    try {
      const reply = await chat(
        [{ role: "system", content: system || "You are a helpful assistant." }, ...(messages || [])],
        { maxTokens: maxTokens || 600, temperature: 0.6 }
      );
      return c.json({ reply }, 200);
    } catch (e: any) {
      return c.json({ error: e?.message || "chat failed" }, 500);
    }
  })

  // ---- Public proxy the EMBEDDED widget calls (no keys exposed) ----
  .post('/widget-chat', async (c) => {
    const { system, messages, maxTokens } = await c.req.json();
    try {
      const reply = await chat(
        [{ role: "system", content: system || "You are a helpful assistant." }, ...(messages || [])],
        { maxTokens: maxTokens || 600, temperature: 0.6 }
      );
      return c.json({ reply }, 200);
    } catch (e: any) {
      return c.json({ reply: "Sorry, I'm having trouble right now. Please try again shortly.", error: e?.message }, 200);
    }
  })

  // ---- Build the embeddable widget script (deterministic, always valid) ----
  .post('/generate', async (c) => {
    const body = await c.req.json();
    const cfg: WidgetConfig = {
      botName: body.botName || "Assistant",
      company: body.company || "Company",
      botType: body.botType || "custom",
      greeting: body.greeting || "Hi! How can I help you today?",
      subtitle: body.subtitle || "Typically replies in seconds",
      placeholder: body.placeholder || "Type a message...",
      systemPrompt: body.systemPrompt || "You are a helpful assistant.",
      themeColor: body.themeColor || "#5b8cff",
      position: body.position || "bottom-right",
      avatar: body.avatar || "🤖",
      btnSize: Number(body.btnSize) || 64,
      winWidth: Number(body.winWidth) || 380,
      borderRadius: Number(body.borderRadius) || 16,
      fontStyle: body.fontStyle || "system-ui,-apple-system,sans-serif",
      darkMode: body.darkMode || "auto",
      maxTokens: Number(body.maxTokens) || 600,
      apiBase: publicBase(c),
    };
    const code = buildWidget(cfg);
    return c.json({ code, lines: code.split("\n").length, bytes: code.length }, 200);
  })

  // ---- Streamed AI commentary while "dispensing" (nice UX, optional) ----
  .post('/dispense-stream', async (c) => {
    const { botType, botName } = await c.req.json();
    const stream = new ReadableStream({
      async start(controller) {
        const enc = new TextEncoder();
        try {
          for await (const delta of chatStream([
            { role: "system", content: "You are a terse build log narrator. Output 4-6 very short status lines describing assembling a chat widget. One line each, no numbering, lowercase, under 6 words each." },
            { role: "user", content: `Narrate building a ${botType} widget named ${botName}.` },
          ], { maxTokens: 120 })) {
            controller.enqueue(enc.encode(delta));
          }
        } catch {
          controller.enqueue(enc.encode("assembling widget...\nwiring api proxy...\ninjecting styles...\nready."));
        }
        controller.close();
      },
    });
    return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  })

  // ---- Autumn billing (anonymous device-ID customers, no accounts) ----
  .use("/autumn/*", autumnHandler({
    identify: (c) => {
      const deviceId = c.req.header("x-device-id") || "anon";
      return { customerId: deviceId };
    },
  }))

  // ---- Saved configs CRUD ----
  .get('/configs', async (c) => {
    const rows = await db.select().from(schema.configs).orderBy(desc(schema.configs.updatedAt));
    return c.json({ configs: rows }, 200);
  })
  .get('/configs/:id', async (c) => {
    const id = Number(c.req.param("id"));
    const [row] = await db.select().from(schema.configs).where(eq(schema.configs.id, id));
    if (!row) return c.json({ error: "not found" }, 404);
    return c.json({ config: row }, 200);
  })
  .post('/configs', async (c) => {
    const b = await c.req.json();
    const values = {
      name: b.name || b.botName || "Untitled Bot",
      botType: b.botType, botName: b.botName, company: b.company,
      greeting: b.greeting, subtitle: b.subtitle, placeholder: b.placeholder,
      systemPrompt: b.systemPrompt, themeColor: b.themeColor, position: b.position,
      avatar: b.avatar, btnSize: Number(b.btnSize) || 64, winWidth: Number(b.winWidth) || 380,
      borderRadius: Number(b.borderRadius) || 16, fontStyle: b.fontStyle, darkMode: b.darkMode,
      maxTokens: Number(b.maxTokens) || 600, generatedCode: b.generatedCode || "",
    };
    if (b.id) {
      const [row] = await db.update(schema.configs)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(schema.configs.id, Number(b.id))).returning();
      return c.json({ config: row }, 200);
    }
    const [row] = await db.insert(schema.configs).values(values).returning();
    return c.json({ config: row }, 201);
  })
  .delete('/configs/:id', async (c) => {
    const id = Number(c.req.param("id"));
    await db.delete(schema.configs).where(eq(schema.configs.id, id));
    return c.json({ ok: true }, 200);
  });

export type AppType = typeof app;
export default app;
