import { Subcommand } from "@/builders/commands"
import { ActionRow, Button, Container, Section, Separator, Text, Thumbnail } from "@/builders/components"
import type { Player, Track } from "magmastream"
import { formatDuration } from "modules/helpers"
import { hasPlayer, inSameVC, requester, thumbnail } from "modules/music"
import type { ArrayAtLeastOne } from "modules/types"
import { type AnyTextableGuildChannel, CommandInteraction, ComponentInteraction, ComponentTypes, MessageFlags, type SectionComponent,
	type SeparatorComponent, type TextDisplayComponent } from "oceanic.js"

export const cmd = Subcommand("queue", "Show the queue")

const perPage = 8

const buildQueue = async (current: Track | null, player: Player, index = 0) => {
	const components: ArrayAtLeastOne<SectionComponent | TextDisplayComponent | SeparatorComponent> = current
		? [
			Section(
				[
					Text([
						`## Now playing: ${current.uri ? `[${current.title}](${current.uri})` : current.title}`,
						`**${current.author}**${formatDuration(current.duration)} | ${requester(current.requester)}`,
					].join("\n")),
				],
				Thumbnail(thumbnail(current)),
			),
		]
		: [
			Text("### no track currently playing"),
		]

	const size = await player.queue.size()
	if (index >= size) index = 0

	if (size) {
		components.push(Separator(true, "large"))

		const tracks = await player.queue.getSlice(index, index + perPage)
		components.push(Text(`## Queue: ${index + 1}-${index + tracks.length}/${size}`))

		components.push(...tracks.map((e, i) =>
			Section(
				[Text([
					`${i + index + 1}. **${e.uri ? `[${e.title}](<${e.uri}>)` : e.title}**`,
					`**${e.author}**${formatDuration(e.duration)} | ${requester(e.requester)}`,
				].join("\n"))],
				Button(`del ${index} ${e.queueId ?? ""}`, "delet", "DANGER", { disabled: e.queueId === undefined }),
			)
		))
	}

	return [
		Container(components),
		ActionRow([
			Button(
				`que ${index - perPage < 0 ? Math.max(0, Math.ceil(size / perPage) - 1) * perPage : index - perPage}`,
				"prev",
				"SECONDARY",
			),
			Button(`que ${index}`, "refresh", "SECONDARY"),
			Button(`que ${index + perPage}`, "next", "SECONDARY"),
		]),
	]
}

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	const { client: bot } = interaction

	const player = bot.ms.getPlayer(interaction.guildID)
	if (!player) return await interaction.reply("im not playing anything")

	const current = await player.queue.getCurrent()

	await interaction.reply({
		allowedMentions: { users: false },
		flags: MessageFlags.IS_COMPONENTS_V2,
		components: await buildQueue(current, player),
	})
}

export async function button(interaction: ComponentInteraction<ComponentTypes.BUTTON, AnyTextableGuildChannel>) {
	await interaction.deferUpdate()
	const { customID } = interaction.data

	const player = await hasPlayer(interaction)
	if (!player || !await inSameVC(interaction)) return

	if (customID.split(" ")[0] === "del") {
		const queueId = customID.split(" ")[2]!
		const track = await player.queue.removeById(queueId)
		if (track) {
			await interaction.reply({
				flags: MessageFlags.EPHEMERAL,
				content: `removed ${track.uri ? `[${track.title}](${track.uri})` : track.title} from queue`,
			})
		}
	}

	const current = await player.queue.getCurrent()
	let index = Math.max(parseInt(customID.split(" ")[1] || "0") ?? 0, 0)

	await interaction.editOriginal({
		allowedMentions: { users: false },
		flags: MessageFlags.IS_COMPONENTS_V2,
		components: await buildQueue(current, player, index),
	})
}
