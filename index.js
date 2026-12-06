require("dotenv").config();
const { Bot } = require("grammy");
const store = require("./storage/store");
const { languageKeyboard, subscriptionKeyboard, mainKeyboard } = require("./telegram/keyboards");
const { isSubscribed } = require("./telegram/subscription");
const { messages } = require("./config/messages");
const { registerCommands } = require("./telegram/registerCommands");
const token = process.env.BOT_TOKEN;
if (!token) { console.error("Missing BOT_TOKEN. Copy .env.example to .env."); process.exit(1); }
const bot = new Bot(token);
const channel = process.env.CHANNEL_USERNAME || "@yahia_rova_bot";
const langOf = (ctx) => store.getUser(ctx.from.id)?.language || "ar";

bot.command("start", async (ctx) => {
  store.ensureUser(ctx.from.id, ctx.from);
  await ctx.reply(messages[langOf(ctx)].welcome, { reply_markup: languageKeyboard() });
});
bot.command("help", async (ctx) => ctx.reply(messages[langOf(ctx)].help));
bot.command("settings", async (ctx) => ctx.reply(messages[langOf(ctx)].settings, { reply_markup: mainKeyboard(langOf(ctx)) }));
bot.command("status", async (ctx) => {
  const stats = store.getStats();
  const en = langOf(ctx) === "en";
  await ctx.reply(en ? `ROVA Telegram controller is online. Registered users: ${stats.users}. WhatsApp engine: not connected yet.` : `𝗥𝗢𝗩𝗔 تعمل حاليًا.\nمستخدمو تيليجرام: ${stats.users}\nمحرك واتساب: لم يتم ربطه بعد.`);
});
bot.callbackQuery(/^lang:(ar|en)$/, async (ctx) => {
  await store.setLanguage(ctx.from.id, ctx.match[1]);
  await ctx.answerCallbackQuery();
  await ctx.reply(messages[ctx.match[1]].subscription, { reply_markup: subscriptionKeyboard(channel) });
});
bot.callbackQuery("subscription:check", async (ctx) => {
  const ok = await isSubscribed(ctx, channel);
  await ctx.answerCallbackQuery({ text: ok ? "تم التحقق بنجاح" : "اشترك أولًا ثم أعد التحقق", show_alert: !ok });
  if (ok) await ctx.reply(messages[langOf(ctx)].ready, { reply_markup: mainKeyboard(langOf(ctx)) });
});
bot.callbackQuery(/^menu:(connect|sessions|status|settings|support)$/, async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply(messages[langOf(ctx)].menu[ctx.match[1]]);
});
bot.catch((err) => console.error("Telegram update error:", err));
(async () => {
  await store.loadStore();
  await registerCommands(bot);
  await bot.start();
  console.log("ROVA Telegram controller is running.");
})().catch((err) => { console.error("Startup failed:", err); process.exit(1); });
