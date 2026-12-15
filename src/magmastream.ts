import { hex } from "ansis"
import { AutoPlayPlatform, ManagerEventTypes, type NodeOptions, OceanicManager, SearchPlatform, StateStorageType,
	TrackPartial } from "magmastream"
import type { MagmastreamEventFile } from "modules/types"
import { readdir } from "node:fs/promises"
import { join } from "node:path"
import type { Client } from "oceanic.js"

const nodes: NodeOptions[] = [
	{
		identifier: "main",
		host: process.env["NODELINK_HOST"]!,
		port: parseInt(process.env["NODELINK_PORT"]!),
		password: process.env["NODELINK_PASSWORD"]!,
		sessionTimeoutSeconds: 900,
		retryDelayMs: 6000,
		maxRetryAttempts: 300,
	},
]

type LogLevel = "INFO" | "WARN" | "ERROR" | "DEBUG"

const colors: Record<LogLevel, string> = {
	INFO: "#A3BE8C",
	WARN: "#EBCB8B",
	ERROR: "#BF616A",
	DEBUG: "#D08770",
}

const label: Record<LogLevel, string> = {
	INFO: "INF",
	WARN: "WRN",
	ERROR: "ERR",
	DEBUG: "DBG",
}

export function magmaLog(content: any, level: LogLevel = "INFO") {
	console.log(`${hex("#FF791B")`[Magmastream]`} ${hex(colors[level])`${label[level]}`} | ${content}`)
}

export const destroyedNodes: Required<NodeOptions>[] = []

export async function magmastreamer(bot: Client) {
	const magmastream = new OceanicManager(bot, {
		autoPlay: {
			platforms: [
				AutoPlayPlatform.YouTube,
				AutoPlayPlatform.Deezer,
				AutoPlayPlatform.Spotify,
			],
		},
		defaultSearchPlatform: SearchPlatform.YouTube,
		// listenToSIGEvents: false,
		nodes,
		normalizeYouTubeTitles: false,
		playNextOnEnd: true,
		stateStorage: {
			type: StateStorageType.JSON,
			jsonConfig: {
				path: ".magmastream/sessionData",
			},
		},
		trackPartial: [
			TrackPartial.Author,
			TrackPartial.Duration,
			TrackPartial.Identifier,
			TrackPartial.PluginInfo,
			TrackPartial.Requester,
			TrackPartial.SourceName,
			TrackPartial.ThumbNail,
			TrackPartial.Title,
			TrackPartial.Uri,
		],
	})

	const files = await readdir(join(import.meta.dir, "events", "magmastream"))
	for await (const file of files) {
		if (!file.endsWith(".ts")) continue

		const event = await import(`./events/magmastream/${file}`) as MagmastreamEventFile<ManagerEventTypes>
		if (event.once) magmastream.once(event.name, async (...args) => await event.handler(...args, bot).catch(console.error))
		else magmastream.on(event.name, async (...args) => await event.handler(...args, bot).catch(console.error))
	}

	magmastream.on(ManagerEventTypes.NodeDestroy, node => destroyedNodes.push(node.options))

	bot.ms = magmastream

	return bot
}
