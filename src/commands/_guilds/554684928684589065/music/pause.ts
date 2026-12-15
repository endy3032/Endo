import { Subcommand } from "@/builders/commands"
import { inSameVC, isPlaying } from "modules/music"
import { type AnyTextableGuildChannel, CommandInteraction } from "oceanic.js"

export const cmd = Subcommand("pause", "Pause musik")

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	await interaction.defer()

	const result = await isPlaying(interaction)
	if (!result || !await inSameVC(interaction)) return

	await result.player.pause(true)
	await interaction.editOriginal("paused")
}
