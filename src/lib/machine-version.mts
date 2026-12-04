// The copy of Lunamill installed on the machine, apart from the version a
// repository names: which version it is, and what `doctor` and `init` say
// when a newer one is released.
import type { Check } from "../setup.mts";
import { INSTALL_COMMAND } from "./docs-page.mts";
import { isSingleFile, packageVersion } from "./package-root.mts";

const RELEASE = /^\d+\.\d+\.\d+$/;

/** -1, 0, or 1 as version `a` is older than, the same as, or newer than `b`. */
export function compareVersions(a: string, b: string): number {
  if (a === b) return 0;
  const pa = a.split(/[.-]/).map(Number);
  const pb = b.split(/[.-]/).map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

/** The release installed on this machine: the one that handed over to this
 * copy, or this copy itself. Null run from source, and for a copy that is
 * no release, where there is nothing to install over. */
export function machineVersion(
  env: Record<string, string | undefined> = process.env,
  single: boolean = isSingleFile(),
  own: string = single ? packageVersion() : "",
): string | null {
  if (!single) return null;
  const version = env.LUNAMILL_INSTALLED_VERSION || own;
  return RELEASE.test(version) ? version : null;
}

/** `doctor`'s check of the machine's copy against the newest release, or
 * the reason that could not be read. Null where the machine has none. It
 * never fails: a repository runs the version it names either way. */
export function machineVersionLine(
  installed: string | null,
  newest: string | Error,
): Check | null {
  if (installed === null) return null;
  const is = `This machine's lunamill is ${installed}`;
  if (newest instanceof Error)
    return {
      state: "unknown",
      text: `${is}. The newest release could not be read: ${newest.message}`,
    };
  return compareVersions(installed, newest) < 0
    ? {
        state: "unknown",
        text: `${is}, and ${newest} is released. Run: ${INSTALL_COMMAND}`,
      }
    : { state: "pass", text: `${is}, the newest release` };
}
