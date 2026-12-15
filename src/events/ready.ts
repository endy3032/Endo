import { deploy } from "modules/deploy"
import type { EventHandler } from "modules/types"
import type { ClientEvents } from "oceanic.js"

export const name: keyof ClientEvents = "ready"

export const handler: EventHandler<typeof name> = async bot => {
	const identity = `${bot.user.username}#${bot.user.discriminator}`
	const location = `from ${process.platform}`
	const gatewayInfo = `(${(await bot.rest.getBotGateway()).sessionStartLimit.remaining} left)`
	console.log(`[Login] ${identity} ${location} ${gatewayInfo}`)

	if (Bun.argv.includes("deploy")) await deploy(bot)

	if (!bot.ms.initiated) {
		await bot.ms.init({ clientId: bot.user.id })
		console.log("Magmastream Manager initialized")
	}
}
