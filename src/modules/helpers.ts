export function formatDuration(ms: number, prefix = " - ") {
	if (ms === 0) return ""
	const seconds = Math.floor((ms / 1000) % 60).toString().padStart(2, "0")
	const minutes = Math.floor((ms / (1000 * 60)) % 60).toString().padStart(2, "0")
	const hours = Math.floor(ms / (1000 * 60 * 60))

	return prefix + [hours, minutes, seconds].filter(e => e).join(":")
}

export const plural = (count: number) => count > 1 ? "s" : ""

export const trim = (text: string, length = Infinity) => text.length > length ? text.slice(0, length - 1) + "…" : text
