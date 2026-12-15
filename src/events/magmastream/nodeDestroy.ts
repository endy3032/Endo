import { magmaLog } from "@/magmastream"
import { ManagerEventTypes } from "magmastream"
import type { MagmastreamEventHandler } from "modules/types"

export const name = ManagerEventTypes.NodeDestroy

export const handler: MagmastreamEventHandler<typeof name> = async node => magmaLog(`Node ${node.options.identifier} destroyed`)
