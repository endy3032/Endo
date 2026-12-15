import { ManagerEventTypes } from "magmastream"
import type { MagmastreamEventHandler } from "modules/types"
import { appendFile } from "node:fs/promises"

export const name = ManagerEventTypes.Debug

export const handler: MagmastreamEventHandler<typeof name> = async info => {
	await appendFile("magmastream.debug.log", Temporal.Now.plainDateTimeISO().toString() + " | " + info + "\n\n")
}
