import { NumberOption, Subcommand } from "@/builders/commands"
import { hasPlayer, inSameVC } from "modules/music"
import { type AnyTextableGuildChannel, CommandInteraction } from "oceanic.js"

export const cmd = Subcommand("seek", "Seek", { options: [
	NumberOption("s", "seconds", { required: true, minValue: 0, maxValue: 360 }),
] })

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	await interaction.defer()

	const player = await hasPlayer(interaction)
	if (!player || !await inSameVC(interaction)) return

	const seconds = interaction.data.options.getNumber("s", true)

	await player.seek(seconds * 1000)
	await interaction.editOriginal(`seeked ${seconds}s`)
}
