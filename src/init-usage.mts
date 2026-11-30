// The usage of builds in the cloud: `lunamill init` and `init --org` ask
// lunamill.ai for a key of the run's own, shown only to someone whose
// machine already sends its usage, and store it as a secret.
import * as say from "./lib/output.mts";
import {
  requestKey,
  type KeyOutcome,
  type Shown,
} from "./telemetry/device.mts";
import { KEY_NAME } from "./telemetry/settings.mts";

export { telemetryOn } from "./telemetry/settings.mts";

/** The secret a run's Publish job sends its usage with. */
export const USAGE_SECRET = KEY_NAME;

export const USAGE_QUESTION =
  "Send the usage of builds in the cloud to lunamill.ai, as this machine sends its own? Each session's models, tokens, cost, and outcome, by repository and ticket, never code or prompts. Press Enter for yes:";

export type RequestKey = (
  name: string,
  shown: (s: Shown) => void,
) => Promise<KeyOutcome>;

/** Asks lunamill.ai, from this machine, the way `lunamill login` does. */
export const requestKeyHere: RequestKey = (name, shown) =>
  requestKey(
    {
      env: process.env,
      fetch: globalThis.fetch,
      now: Date.now,
      sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    },
    name,
    shown,
  );

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Asks lunamill.ai for a key for builds in the cloud in `where`, an
 * organization or a repository, and returns it, or null after saying why
 * there is none. `retry` is the command that tries again. */
export async function usageKey(
  d: {
    out: say.Out;
    openPage: (url: string) => void;
    requestKey: RequestKey;
  },
  where: string,
  retry: string,
): Promise<string | null> {
  d.out(say.BLANK);
  let got: KeyOutcome;
  try {
    got = await d.requestKey(`GitHub Actions: ${where}`, (s) => {
      d.out(
        say.text(
          "Usage of builds in the cloud. Your browser should open this address. If it does not, open it yourself:",
        ),
      );
      d.out(say.text(`     ${s.address}`));
      d.out(
        say.text(
          `   Confirm the code ${s.code}. Waiting up to ${s.minutes} minutes.`,
        ),
      );
      d.openPage(s.address);
    });
  } catch (e) {
    got = { state: "failed", step: "start", reason: message(e) };
  }
  const again = `To try again, run ${retry}`;
  switch (got.state) {
    case "key":
      d.out(
        say.text(
          got.login
            ? `✓ Confirmed by ${got.login}. Cloud builds in ${where} report to ${got.login}'s workspace.`
            : `✓ Confirmed. Cloud builds in ${where} report to your workspace.`,
        ),
      );
      return got.key;
    case "expired":
      d.out(
        say.text(
          `✗ The code expired before it was confirmed, so nothing is stored for it. ${again}`,
        ),
      );
      return null;
    case "refused":
      d.out(
        say.text(
          `✗ ${(got.message ?? "lunamill.ai is not open to this account yet").replace(/\.+$/, "")}, so nothing is stored for it.`,
        ),
      );
      return null;
    case "failed":
      d.out(
        say.text(
          `✗ Could not get a key from lunamill.ai: ${/^\d/.test(got.reason) ? `it answered ${got.reason}` : got.reason}, so nothing is stored for it. ${again}`,
        ),
      );
      return null;
  }
}
