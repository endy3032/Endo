import { commands } from "@/commands"
import { ApplicationCommandOptionTypes, ApplicationCommandTypes, Client } from "oceanic.js"

export async function deploy(bot: Client) {
	if (Bun.argv.includes("guilds")) {
		// guild specific commands
		for await (const [guild, cmds] of commands.guilds.entries()) {
			const currentCommands = await bot.application.getGuildCommands(guild)
			cmds.forEach(cmd => cmd.id = currentCommands?.find(e => e.name === cmd.name)?.id)
			if (cmds.length) await bot.application.bulkEditGuildCommands(guild, cmds)
		}
	}

	const cmds = commands.global
	if (!cmds.length) return

	// global commands
	if (Bun.argv.includes("global")) {
		const currentCommands = await bot.application.getGlobalCommands()
		cmds.forEach(cmd => cmd.id = currentCommands?.find(e => e.name === cmd.name)?.id)
		await bot.application.bulkEditGlobalCommands(cmds)
	}

	// dev server
	const testGuild = process.env["DISCORD_TEST_GUILD"]
	if (Bun.argv.includes("test") && testGuild) {
		const currentCommands = await bot.application.getGuildCommands(testGuild)
		cmds.forEach(cmd => {
			cmd.id = currentCommands?.find(e => e.name === cmd.name)?.id

			if (cmd.type !== ApplicationCommandTypes.CHAT_INPUT) {
				cmd.name = `[D] ${cmd.name}`
				return
			}

			cmd.description = `[DEV] ${cmd.description}`
			cmd.options?.forEach(opt => {
				opt.description = `[DEV] ${opt.description}`
				if (opt.type !== ApplicationCommandOptionTypes.SUB_COMMAND_GROUP) return
				opt.options?.forEach(subopt => subopt.description = `[DEV] ${subopt.description}`)
			})
		})

		await bot.application.bulkEditGuildCommands(testGuild, cmds.filter(e => e.type !== ApplicationCommandTypes.PRIMARY_ENTRY_POINT))
	}
}
