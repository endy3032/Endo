import { Subcommand } from "@/builders/commands"
import { Container, Section, Text, Thumbnail } from "@/builders/components"
import { formatDuration } from "modules/helpers"
import { isPlaying, thumbnail } from "modules/music"
import { type AnyTextableGuildChannel, CommandInteraction, MessageFlags } from "oceanic.js"

export const cmd = Subcommand("now_playing", "Show the currently playing track")

const progBar = (current: number, total: number, length = 15, passed = "═", remaining = "—", knob = "╪") => {
	const progress = Math.round((current / total) * length)
	return passed.repeat(progress) + knob + remaining.repeat(length - progress - 1)
}

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	const result = await isPlaying(interaction)
	if (!result) return

	const { current: track, player } = result

	const title = track.uri ? `[${track.title}](${track.uri})` : track.title
	const length = 25
	const dura = [formatDuration(player.position, ""), formatDuration(track.duration, "")]
	const prog = track.duration
		? `\`\`\`${dura[0]}${" ".repeat(length - dura.join("").length)}${dura[1]}\n${
			progBar(player.position, track.duration, length)
		}\`\`\``
		: ""
	const requester = track.isAutoplay ? "autoplay from" : "requested by"

	await interaction.reply({
		flags: MessageFlags.IS_COMPONENTS_V2,
		allowedMentions: { users: false },
		components: [
			Container([
				Section(
					[
						Text(`### ${title}\n**${track.author}**`),
						Text(`-# ${requester} <@${track.requester?.id}>`),
					],
					Thumbnail(thumbnail(track)),
				),
				track.duration ? Text(prog) : Text("no duration info"),
			]),
		],
	})
}
