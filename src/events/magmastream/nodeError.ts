import { magmaLog } from "@/magmastream"
import { MagmaStreamError, ManagerEventTypes } from "magmastream"
import type { MagmastreamEventHandler } from "modules/types"

export const name = ManagerEventTypes.NodeError

export const handler: MagmastreamEventHandler<typeof name> = async (node, error) => {
	let errorContent = `[${error.name}] ${error.message} - ${error.cause ?? "No cause"}`
	if (error instanceof MagmaStreamError) {
		errorContent = `[${error.code}] ${error.message} - ${error.cause ? ` - ${error.cause}` : ""}${
			error.context ? `\n${error.context}` : ""
		}`
	}
	magmaLog(`Node ${node.options.identifier}: ${errorContent}`, "ERROR")
}
