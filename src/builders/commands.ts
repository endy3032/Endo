import { trim } from "modules/helpers"
import type { DistributiveOmit as DOmit, Key } from "modules/types"
import type { ApplicationCommandOptionBase, ApplicationCommandOptionsAttachment, ApplicationCommandOptionsBoolean,
	ApplicationCommandOptionsChannel, ApplicationCommandOptionsInteger, ApplicationCommandOptionsMentionable,
	ApplicationCommandOptionsNumber, ApplicationCommandOptionsRole, ApplicationCommandOptionsString, ApplicationCommandOptionsSubCommand,
	ApplicationCommandOptionsUser, AutocompleteChoice, CreateApplicationCommandOptions, CreateChatInputApplicationCommandOptions,
	CreateGuildApplicationCommandOptions, CreateGuildChatInputApplicationCommandOptions, CreateGuildMessageApplicationCommandOptions,
	CreateGuildUserApplicationCommandOptions, CreateMessageApplicationCommandOptions, CreateUserApplicationCommandOptions,
	LocaleMap } from "oceanic.js"
import { ApplicationCommandOptionTypes, ApplicationCommandTypes } from "oceanic.js"

type OmitProps<T, K extends PropertyKey> = DOmit<T, K>

type CreateCommandOptions = CreateApplicationCommandOptions | CreateGuildApplicationCommandOptions
type ChatInputCommandOptions = CreateChatInputApplicationCommandOptions | CreateGuildChatInputApplicationCommandOptions

type CommandBuilder<T extends CreateCommandOptions> = T extends ChatInputCommandOptions
	? (name: string, description: string, props?: OmitProps<T, OmittedCommandProps | "description">) => T
	: (name: string, props?: OmitProps<T, OmittedCommandProps>) => T

type OmittedCommandProps = Key<CreateCommandOptions, "name" | "type" | "id">
const commander = <T extends CreateCommandOptions>(type: T["type"]): CommandBuilder<T> => {
	if (type === ApplicationCommandTypes.CHAT_INPUT) {
		return ((
			name: string,
			description: string,
			props?: OmitProps<T, OmittedCommandProps | "description">,
		): T => ({ name, description, type, ...props } as T)) as CommandBuilder<T>
	}

	return ((
		name: string,
		props?: OmitProps<T, OmittedCommandProps>,
	): T => ({ name, type, ...props } as T)) as CommandBuilder<T>
}

export const GuildCommand = commander<CreateGuildChatInputApplicationCommandOptions>(ApplicationCommandTypes.CHAT_INPUT)
export const GuildUserCommand = commander<CreateGuildUserApplicationCommandOptions>(ApplicationCommandTypes.USER)
export const GuildMessageCommand = commander<CreateGuildMessageApplicationCommandOptions>(ApplicationCommandTypes.MESSAGE)
export const Command = commander<CreateChatInputApplicationCommandOptions>(ApplicationCommandTypes.CHAT_INPUT)
export const UserCommand = commander<CreateUserApplicationCommandOptions>(ApplicationCommandTypes.USER)
export const MessageCommand = commander<CreateMessageApplicationCommandOptions>(ApplicationCommandTypes.MESSAGE)

type OmittedOptionProps = Key<ApplicationCommandOptionBase, "name" | "description" | "type">
const optioner =
	<T extends ApplicationCommandOptionBase, K extends Exclude<keyof T, OmittedOptionProps> = never>(type: T["type"]) =>
	(name: string, description: string, props?: OmitProps<T, OmittedOptionProps | K>): T => ({ name, description, type, ...props } as T)

export const Subcommand = optioner<ApplicationCommandOptionsSubCommand, "required">(ApplicationCommandOptionTypes.SUB_COMMAND)
export const StringOption = optioner<ApplicationCommandOptionsString>(ApplicationCommandOptionTypes.STRING)
export const NumberOption = optioner<ApplicationCommandOptionsNumber>(ApplicationCommandOptionTypes.NUMBER)
export const IntegerOption = optioner<ApplicationCommandOptionsInteger>(ApplicationCommandOptionTypes.INTEGER)
export const BooleanOption = optioner<ApplicationCommandOptionsBoolean>(ApplicationCommandOptionTypes.BOOLEAN)
export const UserOption = optioner<ApplicationCommandOptionsUser>(ApplicationCommandOptionTypes.USER)
export const ChannelOption = optioner<ApplicationCommandOptionsChannel>(ApplicationCommandOptionTypes.CHANNEL)
export const RoleOption = optioner<ApplicationCommandOptionsRole>(ApplicationCommandOptionTypes.ROLE)
export const MentionableOption = optioner<ApplicationCommandOptionsMentionable>(ApplicationCommandOptionTypes.MENTIONABLE)
export const AttachmentOption = optioner<ApplicationCommandOptionsAttachment>(ApplicationCommandOptionTypes.ATTACHMENT)

export const Choice = (
	name: string,
	value: string,
	nameLocalizations?: LocaleMap,
): AutocompleteChoice => ({ name: trim(name, 100), value: trim(value, 100), nameLocalizations })
