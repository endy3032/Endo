import { magmaLog } from "@/magmastream"
import { ManagerEventTypes } from "magmastream"
import { formatDuration } from "modules/helpers"
import type { MagmastreamEventHandler } from "modules/types"

export const name = ManagerEventTypes.PlayerRestored

export const handler: MagmastreamEventHandler<typeof name> = async player => {
	const track = await player.queue.getCurrent()

	magmaLog(
		`Restored player for guild ${player.guildId}: ${track?.title ?? "no current track"} at ${
			formatDuration(player.position, "") || "0:00"
		}`,
	)
}
