// Lunamill's files as releases before 0.2.0 kept them, under `.claude/`.
// The sync moves a checkout's into `.lunamill/`; what reads files another
// version may have written, such as another commit's or another
// repository's, reads the old place where the new one is missing.
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmdirSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import {
  APPROVAL_POLICIES,
  CHANGE_TYPES_FILE,
  CHOICES_FILE,
  CONFIG_FILE,
  IMPORT_LINE,
  LOCK_FILE,
  RULES_FILE,
} from "./layout.mts";

export const OLD_CONFIG_FILE = ".claude/lunamill.yaml";
const OLD_RULES_FOLDER = ".claude/lunamill";
const OLD_IMPORT_LINE = `@${OLD_RULES_FOLDER}/rules.md`;
const OLD_APPROVAL_POLICIES = ".claude/approval-policies";

/** Each old path and the new one, in the order the sync moves them. A
 * folder ends with `/`. */
export const MOVES: readonly (readonly [string, string])[] = [
  [OLD_CONFIG_FILE, CONFIG_FILE],
  [".claude/lunamill.lock", LOCK_FILE],
  [".claude/lunamill.choices.yaml", CHOICES_FILE],
  [`${OLD_RULES_FOLDER}/rules.md`, RULES_FILE],
  [".claude/change-types.md", CHANGE_TYPES_FILE],
  [`${OLD_APPROVAL_POLICIES}/`, `${APPROVAL_POLICIES}/`],
];

/** Where releases before 0.2.0 kept the file now at `path`. */
export const oldPathOf = (path: string): string =>
  MOVES.find(([, to]) => to === path)?.[0] ?? path;

/** Where `path` is now, for a path a lock written before 0.2.0 names. */
export function newPathOf(path: string): string {
  for (const [from, to] of MOVES)
    if (from.endsWith("/") ? path.startsWith(from) : path === from)
      return to + path.slice(from.length);
  return path;
}

/** Whether a checkout has the old config and not the new one. */
export const isOldLayout = (root: string): boolean =>
  existsSync(join(root, OLD_CONFIG_FILE)) &&
  !existsSync(join(root, CONFIG_FILE));

/** Moves an old-layout checkout's files to `.lunamill/`, and returns the
 * lines the sync prints for it: none when the checkout is not one. */
export function moveOldLayout(root: string): string[] {
  if (!isOldLayout(root)) return [];
  const lines: string[] = [];
  for (const [from, to] of MOVES) {
    const at = join(root, from);
    if (!existsSync(at)) continue;
    mkdirSync(dirname(join(root, to)), { recursive: true });
    renameSync(at, join(root, to));
    lines.push(`moved ${from} → ${to}`);
  }
  const rules = join(root, OLD_RULES_FOLDER);
  if (existsSync(rules) && readdirSync(rules).length === 0) rmdirSync(rules);

  const claudeMd = join(root, "CLAUDE.md");
  if (existsSync(claudeMd)) {
    const text = readFileSync(claudeMd, "utf8");
    const lines2 = text.split("\n");
    const after = lines2
      .map((l) => (l.trim() === OLD_IMPORT_LINE ? IMPORT_LINE : l))
      .join("\n");
    if (after !== text) {
      writeFileSync(claudeMd, after);
      lines.push("wrote CLAUDE.md");
    }
  }

  const config = join(root, CONFIG_FILE);
  const text = readFileSync(config, "utf8");
  const after = newPolicyPaths(text);
  if (after !== text) {
    writeFileSync(config, after);
    lines.push(`wrote ${CONFIG_FILE}`);
  }
  return lines;
}

/** Text with each approval policy's old folder named at its new one: a
 * preset written for an earlier release names `.claude/approval-policies/`
 * in its `run:` lines. */
export const newPolicyPaths = (text: string) =>
  text.replaceAll(`${OLD_APPROVAL_POLICIES}/`, `${APPROVAL_POLICIES}/`);

/** A file read at its new path, or at its old one where that is missing,
 * with the path it was read from; null when neither is there. */
export function readEither(
  read: (path: string) => string | null,
  path: string,
): { path: string; text: string } | null {
  const now = read(path);
  if (now !== null) return { path, text: now };
  const old = MOVES.find(([, to]) => to === path)?.[0];
  if (!old) return null;
  const then = read(old);
  return then === null ? null : { path: old, text: then };
}

/** `readEither` for a read that waits, such as one through the code
 * host. */
export async function readEitherAsync(
  read: (path: string) => Promise<string | null>,
  path: string,
): Promise<{ path: string; text: string } | null> {
  const now = await read(path);
  if (now !== null) return { path, text: now };
  const old = oldPathOf(path);
  if (old === path) return null;
  const then = await read(old);
  return then === null ? null : { path: old, text: then };
}

/** What a command other than the sync says in an old-layout checkout,
 * `version` being its own. */
export const oldLayoutMessage = (version: string): string =>
  `✗ Lunamill's files are in .claude/, and Lunamill ${version} reads them from .lunamill/. Run: lunamill sync`;
