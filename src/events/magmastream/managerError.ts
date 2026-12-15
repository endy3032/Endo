import { magmaLog } from "@/magmastream"
import { ManagerEventTypes } from "magmastream"
import type { MagmastreamEventHandler } from "modules/types"

export const name = ManagerEventTypes.ManagerError

export const handler: MagmastreamEventHandler<typeof name> = async error => magmaLog(error, "ERROR")
