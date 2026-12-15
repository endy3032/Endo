import { destroyedNodes } from "@/magmastream"
import { Player, type PortableUser, type Track } from "magmastream"
import type { AnyTextableGuildChannel, CommandInteraction, ComponentInteraction, ComponentTypes, SelectMenuTypes } from "oceanic.js"

type GuildCommandInteraction = CommandInteraction<AnyTextableGuildChannel>
type GuildComponentInteraction = ComponentInteraction<ComponentTypes.BUTTON | SelectMenuTypes, AnyTextableGuildChannel>
type GuildInteraction = GuildCommandInteraction | GuildComponentInteraction

export async function inVC(interaction: GuildInteraction) {
	const vc = interaction.member?.voiceState?.channelID
	if (vc) return vc

	await interaction.replyOrEdit("ur not in a vc lil bro")
	return false
}

export async function inSameVC(interaction: GuildInteraction) {
	const { ms } = interaction.client

	const vc = await inVC(interaction)
	if (!vc) return false

	const player = ms.getPlayer(interaction.guildID)
	if (!player) return vc

	if (vc === player.voiceChannelId) return vc

	await interaction.replyOrEdit("ur not in my vc lil bro")
	return false
}

export async function createPlayer(interaction: GuildInteraction, voiceChannelId: string) {
	const existingPlayer = interaction.client.ms.getPlayer(interaction.guildID)
	if (existingPlayer) return existingPlayer

	const player = interaction.client.ms.create({
		guildId: interaction.guildID,
		textChannelId: interaction.channelID,
		voiceChannelId,
		selfDeafen: true,
		volume: 5,
	})

	player.setAutoplay(true, interaction.user)
	await player.setNodeLinkCrossfade({ enabled: true, duration: 2000, mode: "preload", curve: "s-curve" })

	return player
}

export async function hasPlayer(interaction: GuildInteraction) {
	const { ms } = interaction.client

	const player = ms.getPlayer(interaction.guildID)
	if (player) return player

	await interaction.replyOrEdit("im not active")
	return false
}

async function hasCurrentTrack(player: Player) {
	const current = await player.queue.getCurrent()
	return current
}

export async function isPlaying(interaction: GuildInteraction) {
	const player = await hasPlayer(interaction)
	if (!player) return false

	const current = await hasCurrentTrack(player)
	if (current) return { player, current }

	await interaction.replyOrEdit("im not playing anything")
	return false
}

let nodeRecovery: Promise<boolean> | null = null
let recoveryEnd: number

function waitForReadyNode(interaction: GuildInteraction, duration = 60_000): Promise<boolean> {
	const { ms } = interaction.client
	if (ms.nodes.some(e => e.ready)) return Promise.resolve(true)

	return new Promise(resolve => {
		recoveryEnd = Temporal.Now.instant().epochMilliseconds + duration
		let interval: ReturnType<typeof setInterval>

		const finish = (ready: boolean) => {
			clearTimeout(timeout)
			clearInterval(interval)
			resolve(ready)
		}

		const timeout = setTimeout(() => finish(false), duration)
		interval = setInterval(() => {
			if (ms.nodes.some(node => node.ready)) finish(true)
		}, 500)
	})
}

function reconnectNodes(interaction: GuildInteraction) {
	const { ms } = interaction.client
	const ready = waitForReadyNode(interaction)

	for (const node of destroyedNodes) {
		ms.createNode(node)
	}

	for (const node of [...ms.nodes.values()]) {
		if (!node.connected) {
			node.connect()
		}
	}

	return ready
}

export async function checkNode(interaction: GuildInteraction) {
	if (!interaction.acknowledged) await interaction.defer()

	const { ms } = interaction.client
	if (ms.nodes.some(e => e.ready)) return true

	const nodeCount = ms.nodes.size

	if (!nodeRecovery) {
		nodeRecovery = (async () => {
			try {
				return await reconnectNodes(interaction)
			} finally {
				nodeRecovery = null
			}
		})()
	}

	await interaction.replyOrEdit(
		`attempting to reconnect to \`${nodeCount}\` possible node(s)\n-# giving up <t:${Math.ceil(recoveryEnd / 1000)}:R>`,
	)

	if (await nodeRecovery) return true

	await interaction.replyOrEdit("all music nodes died :(")
	return false
}

export async function prepareCrossfade(player: Player) {
	const nextTrack = (await player.queue.getSlice(0, 1))[0]
	if (nextTrack) await player.preloadNextTrack(nextTrack)
}

export const thumbnail = (track: Track) => track.artworkUrl ?? "https://upload.wikimedia.org/wikipedia/commons/c/ca/1x1.png"

export const requester = (requester: PortableUser | null) =>
	requester
		? requester.id
			? `<@${requester.id}>`
			: `@${requester.globalName ?? requester.displayName ?? requester.username}`
		: "unknown"
