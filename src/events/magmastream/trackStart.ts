import { Container, Section, Text, Thumbnail } from "@/builders/components"
import { ManagerEventTypes } from "magmastream"
import { hexToDecimal, services } from "modules/colors"
import { formatDuration } from "modules/helpers"
import { prepareCrossfade, thumbnail } from "modules/music"
import type { MagmastreamEventHandler } from "modules/types"
import { MessageFlags } from "oceanic.js"

export const name = ManagerEventTypes.TrackStart

export const handler: MagmastreamEventHandler<typeof name> = async (player, track, _, bot) => {
	const title = track.uri ? `[${track.title}](${track.uri})` : track.title
	const requester = track.isAutoplay ? "autoplay from" : "requested by"

	await prepareCrossfade(player)

	if (player.textChannelId) {
		const message = await bot.rest.channels.createMessage(player.textChannelId, {
			flags: MessageFlags.IS_COMPONENTS_V2,
			allowedMentions: { users: false },
			components: [
				Text("now playing:"),
				Container([Section(
					[
						Text(`### ${title}\n**${track.author}**${formatDuration(track.duration)}\n`),
						Text(`-# ${requester} <@${track.requester?.id}>`),
					],
					Thumbnail(thumbnail(track)),
				)], { accentColor: hexToDecimal(services[track.sourceName]) }),
			],
		})

		player.setNowPlayingMessage(message)
	}
}
