import { NumberOption, Subcommand } from "@/builders/commands"
import { hasPlayer, inSameVC } from "modules/music"
import { type AnyTextableGuildChannel, CommandInteraction, MessageFlags } from "oceanic.js"

export const cmd = Subcommand("volume", "Adjust the volume", { options: [
	NumberOption("value", "volume", { required: false, minValue: 0, maxValue: 125 }),
] })

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	await interaction.defer()

	const player = await hasPlayer(interaction)
	if (!player || !await inSameVC(interaction)) return

	const volume = interaction.data.options.getNumber("value")
	if (volume === undefined) {
		return await interaction.editOriginal(`current volume is ${player.volume}%`, { flags: MessageFlags.EPHEMERAL })
	}

	await player.setVolume(volume)
	await interaction.editOriginal(`volume set to ${volume}%`)
}
