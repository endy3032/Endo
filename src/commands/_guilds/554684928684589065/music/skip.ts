import { IntegerOption, Subcommand } from "@/builders/commands"
import { inSameVC, isPlaying } from "modules/music"
import { type AnyTextableGuildChannel, CommandInteraction } from "oceanic.js"

export const cmd = Subcommand("skip", "Skip the current song", {
	options: [
		IntegerOption("amount", "Number of songs to skip", { required: false }),
	],
})

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	await interaction.defer()

	const amount = interaction.data.options.getInteger("amount")

	const player = await isPlaying(interaction)
	if (!player || !await inSameVC(interaction)) return

	const { current } = player
	await player.player.skip(Math.min(amount ?? 1, await player.player.queue.size()))

	await interaction.editOriginal(`skipped ${amount && amount > 1 ? `${amount} songs` : current.title}`)
}
