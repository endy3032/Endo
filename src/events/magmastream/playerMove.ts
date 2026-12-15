import { magmaLog } from "@/magmastream"
import { ManagerEventTypes } from "magmastream"
import type { MagmastreamEventHandler } from "modules/types"

export const name = ManagerEventTypes.PlayerMove

export const handler: MagmastreamEventHandler<typeof name> = async (player, oldChannel, newChannel) =>
	magmaLog(`Player moved from channel ${oldChannel} to ${newChannel} in guild ${player.guildId}`)
