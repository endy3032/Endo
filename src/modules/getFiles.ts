import { readdir } from "node:fs/promises"
import { resolve } from "node:path"

type FileTypes = "json" | "ts" | "tsx" | "folders"

type Options = {
	fileTypes: FileTypes[]
	noIndex?: boolean
	regex?: RegExp
}

const defaultOptions = {
	fileTypes: ["ts", "tsx"],
	noIndex: true,
	regex: /^[^_]+.*$/,
} satisfies Options

export function absPath(importMeta: ImportMeta) {
	return new URL("file://" + importMeta.dir)
}

export async function getFiles(dir: string, options?: Options) {
	const { fileTypes, noIndex, regex } = { ...defaultOptions, ...options }
	const extRE = new RegExp(`\\.(${typeof fileTypes === "string" ? fileTypes : fileTypes.join("|")})$`)

	const path = resolve(process.cwd(), "src", dir)

	return (await readdir(path, { withFileTypes: true }))
		.filter(entry =>
			((fileTypes.includes("folders") && entry.isDirectory()) || (entry.isFile() && extRE.test(entry.name)))
			&& (noIndex ? !entry.name.startsWith("index.") : true)
			&& regex.test(entry.name)
		)
}
