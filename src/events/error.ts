import type { EventHandler } from "modules/types"
import { type ClientEvents } from "oceanic.js"

export const name: keyof ClientEvents = "error"

export const handler: EventHandler<typeof name> = async (info, shard) => {
	console.error(`Something broke on shard ${shard?.id}!`)
	console.error(info instanceof Error ? Object.entries(info) : info)
	console.error(`/shardbreak${shard}!`)
}
