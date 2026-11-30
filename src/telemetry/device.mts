// The OAuth device flow against the API: a code the person confirms at
// app.lunamill.ai/activate, then the ingest key it gives. `lunamill login`
// keeps the key on the machine; `lunamill init` stores it as a secret for
// builds in the cloud. Each prints its own lines.
import { installedVersion } from "../lib/docs-page.mts";
import { apiUrl } from "./settings.mts";

type Env = Record<string, string | undefined>;

export type DeviceDeps = {
  env: Env;
  fetch: typeof fetch;
  now: () => number;
  sleep: (ms: number) => Promise<void>;
};

/** What the person is shown once the code is issued. */
export type Shown = { address: string; code: string; minutes: number };

export type KeyOutcome =
  | { state: "key"; key: string; login: string | null }
  | { state: "expired" }
  | { state: "refused"; message: string | null }
  | { state: "failed"; step: "start" | "token"; reason: string };

type DeviceCode = {
  device_code: string;
  user_code: string;
  verification_uri: string;
  verification_uri_complete?: string;
  interval?: number;
  expires_in?: number;
};

export async function post(
  d: Pick<DeviceDeps, "env" | "fetch">,
  path: string,
  body: unknown,
  key?: string,
): Promise<{ status: number; json: Record<string, unknown> }> {
  const response = await d.fetch(`${apiUrl(d.env)}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent": `lunamill/${installedVersion()}`,
      ...(key ? { authorization: `Bearer ${key}` } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  let json: Record<string, unknown> = {};
  try {
    json = (await response.json()) as Record<string, unknown>;
  } catch {
    // An answer with no JSON is judged by its status alone.
  }
  return { status: response.status, json };
}

const reasonOf = (answer: { status: number; json: Record<string, unknown> }) =>
  `${answer.status}${answer.json.error ? `, ${String(answer.json.error)}` : ""}`;

/** Asks for a key named `name`, and waits until the person confirms the
 * code or it expires. A network failure throws. */
export async function requestKey(
  d: DeviceDeps,
  name: string,
  shown: (s: Shown) => void,
): Promise<KeyOutcome> {
  const started = await post(d, "/v1/device/code", {
    client: "lunamill",
    name,
  });
  if (started.status !== 200)
    return { state: "failed", step: "start", reason: reasonOf(started) };
  const code = started.json as unknown as DeviceCode;
  const expires = code.expires_in ?? 900;
  shown({
    address: code.verification_uri_complete ?? code.verification_uri,
    code: code.user_code,
    minutes: Math.round(expires / 60),
  });
  let interval = (code.interval ?? 5) * 1000;
  const deadline = d.now() + expires * 1000;
  while (d.now() < deadline) {
    await d.sleep(interval);
    const answer = await post(d, "/v1/device/token", {
      device_code: code.device_code,
    });
    if (answer.status === 200 && typeof answer.json.key === "string")
      return {
        state: "key",
        key: answer.json.key,
        login: answer.json.login ? String(answer.json.login) : null,
      };
    const error = String(answer.json.error ?? "");
    if (error === "authorization_pending") continue;
    if (error === "slow_down") {
      interval += 5000;
      continue;
    }
    if (error === "access_denied")
      return {
        state: "refused",
        message: answer.json.message ? String(answer.json.message) : null,
      };
    if (error === "expired_token") break;
    return { state: "failed", step: "token", reason: reasonOf(answer) };
  }
  return { state: "expired" };
}
