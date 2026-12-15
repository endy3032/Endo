import type { EventFile } from "modules/types"
import { readdir } from "node:fs/promises"
import { join } from "node:path"
import { Client, type ClientEvents, CommandInteraction, ComponentInteraction, Intents, type InteractionContent } from "oceanic.js"
import { magmastreamer } from "./magmastream"

const bot = await magmastreamer(new Client({
	token: process.env["DISCORD_TOKEN"],
	gateway: {
		intents: [
			Intents.GUILDS,
			Intents.GUILD_VOICE_STATES,
		],
	},
}))

// bot.shards.values().forEach(e => e.on())
bot.shards.options.maxResumeAttempts = Infinity

const files = await readdir(join(import.meta.dir, "events"))
for await (const file of files) {
	if (!file.endsWith(".ts")) continue

	const event = await import(`./events/${file}`) as EventFile<keyof ClientEvents>
	if (event.once) bot.once(event.name, async (...args) => await event.handler(...args, bot).catch(console.error))
	else bot.on(event.name, async (...args) => await event.handler(...args, bot).catch(console.error))
}

// function behavior overrides
CommandInteraction.prototype.replyOrEdit = async function(content: string | InteractionContent, options?: InteractionContent) {
	options = typeof content === "string" ? { ...options, content } : content
	return this.acknowledged ? this.editOriginal(options) : this.reply(options)
}

ComponentInteraction.prototype.replyOrEdit = CommandInteraction.prototype.replyOrEdit

export { bot }
