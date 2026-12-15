import { magmaLog } from "@/magmastream"
import { ManagerEventTypes } from "magmastream"
import type { MagmastreamEventHandler } from "modules/types"

export const name = ManagerEventTypes.PlayerCreate

export const handler: MagmastreamEventHandler<typeof name> = async player =>
	magmaLog(`Player created for guild ${player.guildId} on node ${player.node.options.identifier}`)
