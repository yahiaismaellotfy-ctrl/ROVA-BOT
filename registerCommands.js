async function registerCommands(bot) { await bot.api.setMyCommands([
 {command:"start",description:"بدء تشغيل ROVA"},
 {command:"help",description:"المساعدة والأوامر"},
 {command:"status",description:"حالة النظام"},
 {command:"settings",description:"القائمة الرئيسية"}
]); }
module.exports = { registerCommands };
