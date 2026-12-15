import { trim } from "modules/helpers"
import type { ArrayAtLeastOne, ArrayOneToN, Singular, TExclude, TOmit } from "modules/types"
import { type ButtonComponent, ButtonStyles, ComponentTypes, type ContainerComponent, type MessageActionRow, type SectionComponent,
	type SelectMenuComponent, type SelectOption, type SeparatorComponent, SeparatorSpacingSize, type StringSelectMenu, type TextButton,
	type TextDisplayComponent, type ThumbnailComponent, type URLButton } from "oceanic.js"

type ActionRowComponents = [SelectMenuComponent] | ArrayOneToN<ButtonComponent, 5>

const CustomIDLen = 100
const ButtonLabelLen = 80
const ButtonURLLen = 512
const TextContentLen = 4000
const SelectLabelLen = 100
const SelectValueLen = 100
const SelectDescriptionLen = 100

export const ActionRow = (
	components: ActionRowComponents,
	id?: number,
): MessageActionRow => ({
	type: ComponentTypes.ACTION_ROW,
	components: components.filter(e => e !== undefined),
	id,
})

export const Button = (
	customID: string,
	label: string,
	style?: TExclude<typeof ButtonStyles, "LINK" | "PREMIUM">,
	props?: TOmit<TextButton, "customID" | "style" | "label" | "type">,
): TextButton => ({
	type: ComponentTypes.BUTTON,
	style: ButtonStyles[style ?? "PRIMARY"],
	label: trim(label, ButtonLabelLen),
	customID: trim(customID, CustomIDLen),
	...props,
})

export const Link = (
	url: string,
	label: string,
	props?: TOmit<URLButton, "url" | "label" | "type" | "style">,
): URLButton => ({
	type: ComponentTypes.BUTTON,
	style: ButtonStyles.LINK,
	label: trim(label, ButtonLabelLen),
	url: trim(url, ButtonURLLen),
	...props,
})

export const Select = (
	customID: string,
	options: SelectOption[],
	props?: TOmit<StringSelectMenu, "type" | "customID" | "options">,
): StringSelectMenu => ({
	type: ComponentTypes.STRING_SELECT,
	customID: trim(customID, CustomIDLen),
	options,
	...props,
})

export const Option = (
	label: string,
	value: string,
	props?: TOmit<SelectOption, "label" | "value">,
): SelectOption => ({
	...props,
	label: trim(label, SelectLabelLen),
	value: trim(value, SelectValueLen),
	description: props?.description ? trim(props.description, SelectDescriptionLen) : undefined,
})

// text input

// usr selects

// role selects

// mentionable selects

// channel selects

export const Section = (
	components: TextDisplayComponent[],
	accessory: ThumbnailComponent | ButtonComponent,
): SectionComponent => ({
	type: ComponentTypes.SECTION,
	components,
	accessory,
})

export const Text = (content: string, id?: number): TextDisplayComponent => ({
	type: ComponentTypes.TEXT_DISPLAY,
	content: trim(content, TextContentLen),
	id,
})

export const Thumbnail = (url: string, id?: number): ThumbnailComponent => ({
	type: ComponentTypes.THUMBNAIL,
	media: { url },
	id,
})

// media gallery

// file

export const Separator = (
	divider = true,
	spacing: Lowercase<keyof typeof SeparatorSpacingSize> = "small",
	id?: number,
): SeparatorComponent => ({
	type: ComponentTypes.SEPARATOR,
	divider,
	spacing: SeparatorSpacingSize[spacing.toUpperCase() as Uppercase<typeof spacing>],
	id,
})

export const Container = (
	components: ArrayAtLeastOne<Singular<ContainerComponent["components"]>>,
	props?: TOmit<ContainerComponent, "type" | "components">,
): ContainerComponent => ({
	type: ComponentTypes.CONTAINER,
	components,
	...props,
})

// label

// upload

// radio group

// checkbox group

// checkbox
