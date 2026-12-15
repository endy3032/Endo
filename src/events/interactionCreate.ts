import { handleInteraction } from "@/commands"
import type { EventHandler } from "modules/types"
import { appendFile } from "node:fs/promises"
import { type ClientEvents, DiscordRESTError } from "oceanic.js"

export const name: keyof ClientEvents = "interactionCreate"

const logFile = "log.log"
const logContent = (content: any) => `${Temporal.Now.plainDateTimeISO().toString()} ${content}`

export const handler: EventHandler<typeof name> = async interaction => {
	let err: any = undefined

	await handleInteraction(interaction).catch(e => err = e)

	if (err !== undefined) {
		if (err instanceof DiscordRESTError) {
			console.error(`${err.name} ${err.code} - ${err.message}`.replace(interaction.token, "[token]").replace(interaction.id, "[id]"))
			await appendFile(logFile, logContent(err.stack))
		} else {
			console.error(err)
		}
	}

	await appendFile(
		logFile,
		logContent(Bun.inspect(interaction.data, { colors: false, depth: 5, sorted: true }) + "\n\n"),
	)
}
