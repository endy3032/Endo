import { magmaLog } from "@/magmastream"
import { ManagerEventTypes } from "magmastream"
import type { MagmastreamEventHandler } from "modules/types"

export const name = ManagerEventTypes.NodeReconnect

export const handler: MagmastreamEventHandler<typeof name> = async (node, attempt, maxAttempts) =>
	magmaLog(`Node ${node.options.identifier} reconnect ${attempt}/${maxAttempts}`)
