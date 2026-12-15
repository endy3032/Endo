import { createNestedCommand } from "modules/nestedCommands"
import { permString } from "modules/permissions"
import { InteractionContextTypes } from "oceanic.js"

export const { cmd, handlers } = await createNestedCommand("music", "Plays music", import.meta, {
	contexts: [InteractionContextTypes.GUILD],
	defaultMemberPermissions: permString("CONNECT", "SPEAK"),
})
