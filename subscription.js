async function isSubscribed(ctx, channel) {
 try { const m = await ctx.api.getChatMember(channel, ctx.from.id); return ["creator","administrator","member"].includes(m.status) || (m.status==="restricted" && m.is_member===true); }
 catch (e) { console.error("Subscription check failed; make the bot an admin in the channel:", e.message); return false; }
}
module.exports = { isSubscribed };
