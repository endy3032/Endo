import { magmaLog } from "@/magmastream"
import { ManagerEventTypes } from "magmastream"
import type { MagmastreamEventHandler } from "modules/types"

export const name = ManagerEventTypes.PlayerDisconnect

export const handler: MagmastreamEventHandler<typeof name> = async (player, channel) =>
	magmaLog(`Player left channel ${channel} in guild ${player.guildId}`)
