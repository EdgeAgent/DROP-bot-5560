import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const configs = sqliteTable("configs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  botType: text("bot_type").notNull().default("support"),
  botName: text("bot_name").notNull().default("Aria"),
  company: text("company").notNull().default("Acme Corp"),
  greeting: text("greeting").notNull().default(""),
  subtitle: text("subtitle").notNull().default(""),
  placeholder: text("placeholder").notNull().default("Type a message..."),
  systemPrompt: text("system_prompt").notNull().default(""),
  // style
  themeColor: text("theme_color").notNull().default("#5b8cff"),
  position: text("position").notNull().default("bottom-right"),
  avatar: text("avatar").notNull().default("🤖"),
  btnSize: integer("btn_size").notNull().default(64),
  winWidth: integer("win_width").notNull().default(380),
  borderRadius: integer("border_radius").notNull().default(16),
  fontStyle: text("font_style").notNull().default("system-ui,-apple-system,sans-serif"),
  darkMode: text("dark_mode").notNull().default("auto"),
  maxTokens: integer("max_tokens").notNull().default(600),
  // generated artifact
  generatedCode: text("generated_code").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});
