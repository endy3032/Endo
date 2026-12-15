import { Subcommand } from "@/builders/commands"
import { hasPlayer, inSameVC } from "modules/music"
import { type AnyTextableGuildChannel, CommandInteraction } from "oceanic.js"

export const cmd = Subcommand("stop", "Stop and clear the queue")

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	await interaction.defer()

	const player = await hasPlayer(interaction)
	if (!player || !await inSameVC(interaction)) return

	await player.destroy()
	await interaction.editOriginal(`done bye`)
}
