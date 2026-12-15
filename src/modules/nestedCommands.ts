import { join } from "node:path"
import { type ApplicationCommandOptionsSubCommandGroup, ApplicationCommandOptionTypes, ApplicationCommandTypes, Collection,
	type CreateChatInputApplicationCommandOptions } from "oceanic.js"
import { getFiles } from "./getFiles"
import { permString } from "./permissions"
import type { Handlers, Key, SubcommandFile, SubcommandGroupFile } from "./types"

type ExcludedCommandProperties = Key<
	CreateChatInputApplicationCommandOptions,
	"name" | "description" | "type" | "options" | "id" | "dmPermission"
>
type ExtraCommandOptions = Omit<CreateChatInputApplicationCommandOptions, ExcludedCommandProperties>

export async function createNestedCommand(
	name: string,
	description: string,
	importMeta: ImportMeta,
	options?: ExtraCommandOptions,
) {
	const cmd: CreateChatInputApplicationCommandOptions = {
		name,
		description,
		type: ApplicationCommandTypes.CHAT_INPUT,
		defaultMemberPermissions: permString("USE_APPLICATION_COMMANDS"),
		...options,
	}
	cmd.options = []

	const { dir } = importMeta
	const handlers: Handlers = new Collection()

	for await (const file of await getFiles(dir)) {
		const command = await import(join(dir, file.name)) as SubcommandFile
		cmd.options.push(command.cmd)
		handlers.set(`${name}/${command.cmd.name}`, command)
	}

	for await (const folder of await getFiles(dir, { fileTypes: ["folders"] })) {
		const command = await import(join(dir, folder.name, "index.ts")) as SubcommandGroupFile
		cmd.options.push(command.cmd)
		command.handlers.forEach((e, k) => handlers.set(`${name}/${k}`, e))
	}

	return { cmd, handlers }
}

type ExcludedGroupProperties = Key<
	ApplicationCommandOptionsSubCommandGroup,
	"name" | "description" | "type" | "required" | "options"
>
type ExtraGroupOptions = Omit<ApplicationCommandOptionsSubCommandGroup, ExcludedGroupProperties>

export async function createGroup(
	name: string,
	description: string,
	importMeta: ImportMeta,
	options?: ExtraGroupOptions,
): Promise<SubcommandGroupFile> {
	const cmd: ApplicationCommandOptionsSubCommandGroup = {
		name,
		description,
		type: ApplicationCommandOptionTypes.SUB_COMMAND_GROUP,
		...options,
	}
	cmd.options = []

	const handlers: Handlers = new Collection()

	for await (const file of await getFiles(importMeta.dir)) {
		const command = await import(join(importMeta.dir, file.name)) as SubcommandFile
		cmd.options.push(command.cmd)
		handlers.set(`${name}/${command.cmd.name}`, command)
	}

	return { cmd, handlers }
}
