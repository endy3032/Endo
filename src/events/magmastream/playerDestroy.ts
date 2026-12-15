import { magmaLog } from "@/magmastream"
import { ManagerEventTypes } from "magmastream"
import type { MagmastreamEventHandler } from "modules/types"

export const name = ManagerEventTypes.PlayerDestroy

export const handler: MagmastreamEventHandler<typeof name> = async player => magmaLog(`Player destroyed for guild ${player.guildId}`)
