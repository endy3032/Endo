import type { OceanicManager } from "magmastream"
import type { AnyInteractionChannel, InteractionContent, Message, MessageInteractionResponse, Uncached } from "oceanic.js"

type ReplyOrEditReturn = MessageInteractionResponse<this> | Message<AnyInteractionChannel | Uncached>

declare module "oceanic.js" {
	interface Client {
		// moonlink: MoonlinkManager
		ms: OceanicManager
	}

	interface CommandInteraction {
		replyOrEdit(options: InteractionContent): Promise<ReplyOrEditReturn>
		replyOrEdit(content: string, options?: InteractionContent): Promise<ReplyOrEditReturn>
	}

	interface ComponentInteraction {
		replyOrEdit(options: InteractionContent): Promise<ReplyOrEditReturn>
		replyOrEdit(content: string, options?: InteractionContent): Promise<ReplyOrEditReturn>
	}
}
