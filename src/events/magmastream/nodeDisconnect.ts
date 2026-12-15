import { magmaLog } from "@/magmastream"
import { ManagerEventTypes } from "magmastream"
import type { MagmastreamEventHandler } from "modules/types"

export const name = ManagerEventTypes.NodeDisconnect

export const handler: MagmastreamEventHandler<typeof name> = async (node, reason) =>
	magmaLog(`Node ${node.options.identifier} disconnected: ${reason.code ?? "ø"} - ${reason.reason ?? "No reason"}`)
