import path from 'node:path'

/**
 * Where the agents hub lives, and the rules around a user-chosen location.
 *
 * Pure domain logic (`core/`): string operations and `node:path` only — no
 * `node:fs`. Joins use the host's path flavor by default (Windows on the PC
 * and laptop, POSIX on the Mac host); tests pass a flavor explicitly so both
 * layouts stay pinned on any OS. `src/paths.ts#agentsHubDir()` and the setup
 * TUI both call `resolveHubDir`, so there is exactly ONE source of truth
 * for the rule.
 */

/** CONTRACT — root folder name for the agents hub. Renaming it orphans every installed agent and its results. */
export const HUB_FOLDER = 'agents-hub'

/** `path.win32` or `path.posix`; every function defaults to the host's own flavor. */
export type PathFlavor = Pick<typeof path, 'join' | 'isAbsolute'>

/**
 * `parent` + `HUB_FOLDER`, unless `parent` already ends in `HUB_FOLDER` — in
 * which case it is returned unchanged, so picking a folder that is already
 * the hub itself does not nest a second `agents-hub` inside it.
 */
export function hubDirFromParent(parent: string, flavor: PathFlavor = path): string {
  const trimmed = parent.replace(/[\\/]+$/, '')
  const lastSegment = trimmed.split(/[\\/]/).pop()
  if (lastSegment === HUB_FOLDER) return trimmed
  return flavor.join(parent, HUB_FOLDER)
}

/**
 * Validates a user-chosen hub PARENT folder (the TUI's "where should the hub
 * live" prompt). Returns `null` when it is fine to use, or a human-readable
 * reason otherwise.
 */
export function validateHubParent(parent: string, flavor: PathFlavor = path): string | null {
  const trimmed = parent.trim()
  if (trimmed === '') return 'path is empty'
  if (!flavor.isAbsolute(trimmed)) return 'path must be absolute'
  if (trimmed.split(/[\\/]/).includes('..')) return 'path must not contain ".."'
  return null
}

/**
 * The hub folder: `ALBUS_AGENTS_HUB_DIR` when set and non-blank (trimmed),
 * else `<home>/Documents/agents-hub` in the host's separators. The ONE source of truth both
 * `paths.ts#agentsHubDir()` and the setup TUI call into.
 */
export function resolveHubDir(
  env: Record<string, string | undefined>,
  home: string,
  flavor: PathFlavor = path
): string {
  const override = env.ALBUS_AGENTS_HUB_DIR?.trim()
  if (override !== undefined && override !== '') return override

  return flavor.join(home, 'Documents', HUB_FOLDER)
}
