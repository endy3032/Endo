import type { TrackSourceName } from "magmastream"

export const hexToDecimal = (hex: string | undefined) => {
	if (!hex || !hex.length) return undefined
	const num = parseInt(hex.trim().slice(-6), 16)
	if (isNaN(num)) return undefined
	return num
}

export const services: Partial<Record<TrackSourceName, string>> = {
	YouTube: "#ff0000",
	Spotify: "#1ED760",
	// AppleMusic:
}
