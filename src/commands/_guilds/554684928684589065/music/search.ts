import { StringOption, Subcommand } from "@/builders/commands"
import { ActionRow, Container, Option, Section, Select, Separator, Text, Thumbnail } from "@/builders/components"
import { LoadTypes, type Track } from "magmastream"
import { formatDuration, plural } from "modules/helpers"
import { checkNode, createPlayer, inSameVC, prepareCrossfade, thumbnail } from "modules/music"
import { assertNonEmpty, isNonEmpty } from "modules/types"
import { type AnyTextableGuildChannel, CommandInteraction, ComponentInteraction, ComponentTypes, MessageFlags, type SectionComponent,
	type SelectMenuTypes, type SeparatorComponent } from "oceanic.js"

export const cmd = Subcommand("search", "Search for musik", { options: [
	StringOption("name", "song name to search for", { required: true, maxLength: 150 }),
] })

const perPage = 5

export async function main(interaction: CommandInteraction<AnyTextableGuildChannel>) {
	const { client: bot } = interaction

	await interaction.defer()

	const song = interaction.data.options.getString("name")
	if (!song || !song.length) return await interaction.editOriginal("can yu give me a song?", { flags: MessageFlags.EPHEMERAL })

	if (!await checkNode(interaction)) return

	const search = await bot.ms.search(song, { requester: interaction.user })
	const trackCount = Math.min(perPage, search.tracks.length)

	if (!trackCount) return await interaction.editOriginal("no track found :(")

	const tracks = search.tracks.slice(0, trackCount)

	const trackList = tracks.map<SectionComponent>(track => {
		const title = track.uri ? `[${track.title}](${track.uri})` : track.title

		return Section(
			[Text(`### ${title}\n**${track.author}**${formatDuration(track.duration)}\n`)],
			Thumbnail(thumbnail(track)),
		)
	}).flatMap<SectionComponent | SeparatorComponent>((item, i) => i === 0 ? item : [Separator(), item])

	assertNonEmpty(trackList)

	await interaction.editOriginal({
		flags: MessageFlags.IS_COMPONENTS_V2,
		components: [
			Text(`got ${search.tracks.length} results, showing first ${trackCount}`),
			Container(trackList),
			ActionRow([
				Select("trackSelect", tracks.map((track, i) =>
					Option(
						`${i + 1}. ${track.title}`,
						track.uri && track.uri.length < 100 ? track.uri : i.toString(),
						{ description: `${track.author}${formatDuration(track.duration)}` },
					)
				), {
					minValues: 1,
					maxValues: trackCount,
					placeholder: "select tracks to queue...",
				}),
			]),
		],
	})
}

const titleUriRegex = /(?<=\]\()https:\/\/.*(?=\)\n)/

export async function select(interaction: ComponentInteraction<SelectMenuTypes, AnyTextableGuildChannel>) {
	const { client: bot } = interaction

	await interaction.deferUpdate()

	const vc = await inSameVC(interaction)
	if (!vc) return

	const player = await createPlayer(interaction, vc)
	await player.connect()

	const trackPosition = await player.queue.size()

	const tracks: Track[] = []

	for await (let query of interaction.data.values.getStrings()) {
		if (!isNaN(parseInt(query))) {
			// get index for section component in track list
			const index = parseInt(query) * 2

			const trackList = interaction.message.components[1]
			if (trackList?.type !== ComponentTypes.CONTAINER) continue

			const trackInfo = trackList.components[index]
			if (trackInfo?.type !== ComponentTypes.SECTION) continue

			const trackTitle = trackInfo.components[0]?.content.split("\n")[0]
			if (!trackTitle) continue

			const uriMatch = trackTitle.match(titleUriRegex)
			if (uriMatch) query = uriMatch[0]
			else query = trackTitle.slice(4) // cutting out "### "
		}

		const result = await bot.ms.search(query, { requester: interaction.user })
		if ([LoadTypes.Empty, LoadTypes.Error].includes(result.loadType)) continue
		tracks.push(result.tracks[0]!)
		await player.queue.add(result.tracks[0]!)
	}

	const trackList = tracks.map<SectionComponent>(track => {
		const title = track.uri ? `[${track.title}](${track.uri})` : track.title

		return Section(
			[Text(`### ${title}\n**${track.author}**${formatDuration(track.duration)}\n`)],
			Thumbnail(thumbnail(track)),
		)
	}).flatMap<SectionComponent | SeparatorComponent>((item, i) => i === 0 ? item : [Separator(), item])

	await interaction.editOriginal({ components: interaction.message.components })

	if (!isNonEmpty(trackList)) return await interaction.createFollowup("failed to add tracks")

	await interaction.createFollowup({
		flags: MessageFlags.IS_COMPONENTS_V2,
		components: [
			Text(
				`queued ${tracks.length} tracks, playing ${!trackPosition ? "next" : `after ${trackPosition} track${plural(trackPosition)}`}:`,
			),
			Container(trackList),
		],
	})

	if (!player.playing) await player.play()
	await prepareCrossfade(player)
}
