import { Choice, StringOption, Subcommand } from "@/builders/commands"
import { Container, Section, Text, Thumbnail } from "@/builders/components"
import { LoadTypes, type SearchResult } from "magmastream"
import { formatDuration, plural } from "modules/helpers"
import { checkNode, createPlayer, inSameVC, prepareCrossfade, thumbnail } from "modules/music"
import { type AnyTextableGuildChannel, AutocompleteInteraction, CommandInteraction, MessageFlags } from "oceanic.js"

export const cmd = Subcommand("play", "Play musik", {
	options: [
		StringOption("name", "song name to search for", { required: true, autocomplete: true, maxLength: 300 }),
	],
})

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	const { client: bot } = interaction

	await interaction.defer()

	const vc = await inSameVC(interaction)
	if (!vc) return

	const song = interaction.data.options.getString("name")
	if (!song || !song.length) return await interaction.editOriginal("can yu give me a song?")

	if (!await checkNode(interaction)) return

	const player = await createPlayer(interaction, vc)

	const search: SearchResult = await bot.ms.search(song, { requester: interaction.user })

	switch (search.loadType) {
		case LoadTypes.Empty: {
			return await interaction.editOriginal("no results :(")
		}

		case LoadTypes.Error: {
			return await interaction.editOriginal(
				`died, ask endy: ${search.exception.severity ?? "Unknown"} - ${search.exception.message} • ${search.exception.cause}`,
			)
		}

		case LoadTypes.Track:
		case LoadTypes.Search: {
			const track = search.tracks[0]!
			const trackPosition = await player.queue.size()
			await player.queue.add(track)

			const title = track.uri ? `[${track.title}](${track.uri})` : track.title

			await interaction.editOriginal({
				flags: MessageFlags.IS_COMPONENTS_V2,
				components: [
					Text("queued:"),
					Container([
						Section(
							[
								Text(`### ${title}\n**${track.author}**${formatDuration(track.duration)}\n`),
								Text(`-# playing ${!trackPosition ? "next" : `after ${trackPosition} track${plural(trackPosition)}`}`),
							],
							Thumbnail(thumbnail(track)),
						),
					]),
				],
			})
			break
		}

		case LoadTypes.Playlist: {
			const { playlist } = search
			const { tracks } = playlist
			const trackPosition = await player.queue.size()
			await player.queue.add(tracks)

			await interaction.editOriginal({
				flags: MessageFlags.IS_COMPONENTS_V2,
				components: [
					Text("queued:"),
					Container([
						Text(`### ${playlist.name}\n**${playlist.tracks.length}** tracks${formatDuration(playlist.duration)}`),
						Text(`-# playing ${!trackPosition ? "next" : `after ${trackPosition} track${plural(trackPosition)}`}`),
					]),
				],
			})
			break
		}

		default: {
			return await interaction.editOriginal("bro what did you give me")
		}
	}

	await player.connect()
	if (!player.playing) await player.play()
	await prepareCrossfade(player)
}

export async function autocomplete(interaction: AutocompleteInteraction<AnyTextableGuildChannel>) {
	const query = interaction.data.options.getFocused()
	if (query?.name !== "name") return await interaction.result([Choice("how did you get here", "null")])

	if (query.value.toString().length === 0) return await interaction.result([])

	const result = await interaction.client.ms.search(query.value.toString())

	await interaction.result(
		result.tracks.slice(0, 25).map(e => Choice(`${e.title} - ${e.author}`, e.uri && e.uri.length <= 100 ? e.uri : e.title)),
	)
}
