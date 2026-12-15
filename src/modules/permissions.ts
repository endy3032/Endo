import { type PermissionName, Permissions } from "oceanic.js"

export function permString(...permissions: PermissionName[]) {
	let result = 0n
	for (const perm of permissions) {
		result |= Permissions[perm]
	}
	return result.toString()
}
