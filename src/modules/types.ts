import type { ManagerEvents, ManagerEventTypes } from "magmastream"
import type { ApplicationCommandOptionBase, ApplicationCommandOptionsSubCommand, ApplicationCommandOptionsSubCommandGroup,
	AutocompleteInteraction, Client, ClientEvents, Collection, CommandInteraction, ComponentInteraction, ComponentTypes,
	CreateApplicationCommandOptions, CreateApplicationCommandOptionsBase, CreateGuildApplicationCommandOptions,
	SelectMenuTypes } from "oceanic.js"

export type EventHandler<E extends keyof ClientEvents> = (...args: [...ClientEvents[E], bot: Client]) => Promise<void>

export type EventFile<K extends keyof ClientEvents> = {
	name: K
	once?: boolean
	handler: EventHandler<K>
}

export type MagmastreamEventHandler<E extends ManagerEventTypes> = (
	...args: [...ManagerEvents[E], bot: Client]
) => Promise<void>

export type MagmastreamEventFile<K extends ManagerEventTypes> = {
	name: K
	once?: boolean
	handler: MagmastreamEventHandler<K>
}

type BaseCommand = CreateApplicationCommandOptionsBase | ApplicationCommandOptionBase

export type BaseCommandFile<T extends BaseCommand = BaseCommand> = {
	cmd: T
	main: (interaction: CommandInteraction) => Promise<void>
	button?: (interaction: ComponentInteraction<ComponentTypes.BUTTON>) => Promise<void>
	select?: (interaction: ComponentInteraction<SelectMenuTypes>) => Promise<void>
	modal?: (interaction: CommandInteraction) => Promise<void>
	autocomplete?: (interaction: AutocompleteInteraction) => Promise<void>
}

export type Handlers = Collection<string, BaseCommandFile>

export type CommandFile = BaseCommandFile<CreateApplicationCommandOptions>
export type GuildCommandFile = BaseCommandFile<CreateGuildApplicationCommandOptions>
export type SubcommandFile = BaseCommandFile<ApplicationCommandOptionsSubCommand>

export type NestedCommandFile<
	T extends CreateApplicationCommandOptions | CreateGuildApplicationCommandOptions = CreateApplicationCommandOptions,
> = {
	cmd: T
	handlers: Handlers
}
export type SubcommandGroupFile = { cmd: ApplicationCommandOptionsSubCommandGroup; handlers: Handlers }

export type Key<T, K extends keyof T> = keyof Pick<T, K>
export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type TOmit<T, K extends keyof T> = Omit<T, K>
export type TExclude<T, K extends keyof T> = Exclude<keyof T, K>

export type Singular<T extends unknown[]> = T[number]
export type ArrayAtLeastOne<T extends unknown> = [T, ...T[]]
export type FixedArray<T, N extends number, Acc extends T[] = []> = Acc["length"] extends N ? Acc : FixedArray<T, N, [...Acc, T]>
export type ArrayOneToN<T, N extends number> = FixedArray<T, N> extends [infer A, ...infer B] ? [A, ...Partial<B>] : never

export const isNonEmpty = <T>(array: T[]): array is [T, ...T[]] => array.length > 0

export const assertNonEmpty: <T>(array: T[]) => asserts array is [T, ...T[]] = array => {
	if (!array.length) throw new Error("Array must not be empty")
}
