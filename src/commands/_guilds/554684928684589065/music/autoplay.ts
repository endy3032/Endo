import { Subcommand } from "@/builders/commands"
import { Button, Section, Text } from "@/builders/components"
import { type AnyTextableGuildChannel, CommandInteraction, ComponentInteraction, ComponentTypes, MessageFlags } from "oceanic.js"

export const cmd = Subcommand("autoplay", "Toggles autoplay")

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	const { client: bot } = interaction

	const player = bot.ms.getPlayer(interaction.guildID)
	if (!player) return await interaction.reply("im not playing anything")

	const vc = interaction.member?.voiceState?.channelID
	if (vc !== player.voiceChannelId) return await interaction.reply("youre not in my vc lil bro")

	const autoplay = player.isAutoplay
	await interaction.reply({ flags: MessageFlags.IS_COMPONENTS_V2, components: [
		Section([Text(`autoplay is currently ${autoplay ? "on" : "off"}`)], Button("autoplay", `turn ${autoplay ? "off" : "on"}`)),
	] })
}

export async function button(interaction: ComponentInteraction<ComponentTypes.BUTTON, AnyTextableGuildChannel>) {
	const { client: bot } = interaction

	const player = bot.ms.getPlayer(interaction.guildID)
	if (!player) return await interaction.reply("im not playing anything")

	const vc = interaction.member?.voiceState?.channelID
	if (vc !== player.voiceChannelId) return await interaction.reply("youre not in my vc lil bro")

	const autoplay = player.isAutoplay
	player.setAutoplay(!autoplay, interaction.user)
	await interaction.editParent({ flags: MessageFlags.IS_COMPONENTS_V2, components: [
		Section([Text(`autoplay is currently ${autoplay ? "off" : "on"}`)], Button("autoplay", `turn ${autoplay ? "on" : "off"}`)),
	] })
}
