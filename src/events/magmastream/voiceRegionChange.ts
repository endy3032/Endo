import { magmaLog } from "@/magmastream"
import { ManagerEventTypes } from "magmastream"
import type { MagmastreamEventHandler } from "modules/types"

export const name = ManagerEventTypes.VoiceRegionChange

export const handler: MagmastreamEventHandler<typeof name> = async (player, oldRegion, newRegion) =>
	magmaLog(`Player moved from region ${oldRegion} to ${newRegion} in guild ${player.guildId}`)
