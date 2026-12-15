import { Subcommand } from "@/builders/commands"
import { createPlayer, inVC } from "modules/music"
import { type AnyTextableGuildChannel, CommandInteraction } from "oceanic.js"

export const cmd = Subcommand("join", "Join the voice channel you're in")

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	const { client: bot } = interaction

	await interaction.defer()

	const vc = await inVC(interaction)
	if (!vc) return

	let player = bot.ms.getPlayer(interaction.guildID)

	if (player) {
		if (player.voiceChannelId) {
			if (player.voiceChannelId === vc) return interaction.editOriginal("already in")
			return interaction.editOriginal(`go find me at <#${player.voiceChannelId}>`)
		}

		await player.setVoiceChannelId(vc)
	} else {
		player = await createPlayer(interaction, vc)
		await player.connect()
	}

	await interaction.editOriginal(`i have been summoned to <#${vc}>`)
}
