import { GuildCommand } from "@/builders/commands"
import { permString } from "modules/permissions"
import { CommandInteraction } from "oceanic.js"

export const cmd = GuildCommand("meow", "Meow", { defaultMemberPermissions: permString("USE_APPLICATION_COMMANDS") })

export async function main(interaction: CommandInteraction) {
	await interaction.reply("meow")
}
