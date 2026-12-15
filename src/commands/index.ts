import { Choice } from "@/builders/commands"
import { getFiles } from "modules/getFiles"
import type { CommandFile, Handlers, NestedCommandFile } from "modules/types"
import { existsSync } from "node:fs"
import { join, resolve } from "node:path"
import { ApplicationCommandTypes, Collection, type CreateApplicationCommandOptions, type CreateGuildApplicationCommandOptions,
	Interaction, InteractionTypes } from "oceanic.js"

type CommandsMap = {
	global: CreateApplicationCommandOptions[]
	guilds: Collection<string, CreateGuildApplicationCommandOptions[]>
}

type HandlersMap = {
	global: Handlers
	guilds: Collection<string, Handlers>
}

export const commands: CommandsMap = { global: [], guilds: new Collection() }
export const handlers: HandlersMap = { global: new Collection(), guilds: new Collection() }

async function crawlCommands(root: string, key?: string) {
	const commandHandlers = key ? handlers.guilds.getOrInsert(key, new Collection()) : handlers.global

	for await (const entry of await getFiles(root, { fileTypes: ["folders", "ts", "tsx"] })) {
		let importPath = resolve("src", root, entry.name)
		let cmd: CreateApplicationCommandOptions | CreateGuildApplicationCommandOptions

		// standalone commands
		if (entry.isFile()) {
			const command = await import(importPath) as CommandFile
			commandHandlers.set(command.cmd.name, command)
			cmd = command.cmd
		} // groups and subcommands
		else if (entry.isDirectory() && existsSync(join(importPath, "index.ts"))) {
			const command = await import(join(importPath, "index.ts")) as NestedCommandFile
			command.handlers.forEach((handler, name) => commandHandlers.set(name, handler))
			cmd = command.cmd
		} else {
			continue
		}

		if (key && cmd.type !== ApplicationCommandTypes.PRIMARY_ENTRY_POINT) {
			commands.guilds.getOrInsert(key, []).push(cmd)
		} else {
			commands.global.push(cmd)
		}
	}
}

await crawlCommands("commands")

for await (const { name: guild } of await getFiles("commands/_guilds", { fileTypes: ["folders"] })) {
	await crawlCommands(`commands/_guilds/${guild}`, guild)
}

export async function handleInteraction(interaction: Interaction) {
	if (interaction.isCommandInteraction()) {
		if (interaction.isChatInputCommand()) {
			const name = [interaction.data.name, ...(interaction.data.options.getSubCommand() ?? [])]
				.filter(e => e.length).join("/")

			const handler = handlers.global.get(name)
				?? (interaction.guildID ? handlers.guilds.get(interaction.guildID)?.get(name) : undefined)

			if (handler) await handler?.main(interaction)
			else await interaction.reply("i have memory loss")
		} else {
			await interaction.reply("i have memory loss")
		}
	} else if (interaction.isComponentInteraction()) {
		const name = interaction.message.interactionMetadata
			? interaction.message.interactionMetadata.type === InteractionTypes.APPLICATION_COMMAND
				? interaction.message.interactionMetadata.name.split(" ").join("/")
				: null
			: null

		if (!name) return console.log(Bun.inspect(interaction, { colors: true, depth: 8 }))

		const handler = handlers.global.get(name)
			?? (interaction.guildID ? handlers.guilds.get(interaction.guildID)?.get(name) : undefined)

		if (!handler) return await interaction.reply("what is this? go tell endy what you did and how you got this message")

		if (interaction.isButtonComponentInteraction()) {
			handler.button
				? await handler.button(interaction)
				: await interaction.reply("stop pressing me")
		}

		if (interaction.isSelectMenuComponentInteraction()) {
			handler.select
				? await handler.select(interaction)
				: await interaction.reply("stop selecting me")
		}
	} else if (interaction.isAutocompleteInteraction()) {
		const name = [interaction.data.name, ...(interaction.data.options.getSubCommand() ?? [])]
			.filter(e => e.length).join("/")

		const handler = handlers.global.get(name)
			?? (interaction.guildID ? handlers.guilds.get(interaction.guildID)?.get(name) : undefined)

		handler?.autocomplete
			? await handler?.autocomplete(interaction)
			: await interaction.result([
				Choice("unsure how you got this", interaction.data.options.getFocused()?.value.toString() ?? "null"),
			])
	} else if (interaction.isModalSubmitInteraction()) {
		await interaction.reply("hi modal")
	}
}
