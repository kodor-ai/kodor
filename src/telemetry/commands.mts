// `lunamill login`, `logout`, and `telemetry status|show|flush`: hidden
// until telemetry is released, so left out of `lunamill --help`, the docs,
// and init.
//
// `login` runs the OAuth device flow against the API: it prints a code to
// enter at app.lunamill.ai/activate, waits for the sign-in, and keeps the
// ingest key it is given in the credentials file, which a session cannot
// read. The key can only send events.
import { hostname } from "node:os";
import * as say from "../lib/output.mts";
import { removeCredential, writeCredential } from "../lib/credentials.mts";
import { installedVersion } from "../lib/docs-page.mts";
import { loadTelemetry } from "./emit.mts";
import { send } from "./send.mts";
import {
  apiHost,
  apiUrl,
  KEY_NAME,
  KEY_TOOL,
  spoolDir,
  telemetryKey,
  turnedOff,
} from "./settings.mts";
import { Spool } from "./spool.mts";

type Env = Record<string, string | undefined>;

export type Deps = {
  env: Env;
  fetch: typeof fetch;
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  out: (line: string) => void;
  err: (line: string) => void;
  load: () => Promise<unknown>;
};

const defaults = (): Deps => ({
  env: process.env,
  fetch: globalThis.fetch,
  now: Date.now,
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  out: say.plainPrinter(process.stdout),
  err: say.plainPrinter(process.stderr),
  load: loadTelemetry,
});

type DeviceCode = {
  device_code: string;
  user_code: string;
  verification_uri: string;
  verification_uri_complete?: string;
  interval?: number;
  expires_in?: number;
};

async function post(
  d: Deps,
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

export async function login(d: Deps): Promise<number> {
  const started = await post(d, "/v1/device/code", {
    client: "lunamill",
    name: hostname(),
  });
  if (started.status !== 200) {
    d.err(
      `✗ ${apiUrl(d.env)} did not start a sign-in (${started.status}${started.json.error ? `, ${String(started.json.error)}` : ""}).`,
    );
    return 1;
  }
  const code = started.json as unknown as DeviceCode;
  d.out(
    `Open ${code.verification_uri_complete ?? code.verification_uri} and confirm the code ${code.user_code}.`,
  );
  let interval = (code.interval ?? 5) * 1000;
  const deadline = d.now() + (code.expires_in ?? 900) * 1000;
  while (d.now() < deadline) {
    await d.sleep(interval);
    const answer = await post(d, "/v1/device/token", {
      device_code: code.device_code,
    });
    if (answer.status === 200 && typeof answer.json.key === "string") {
      writeCredential({
        tool: KEY_TOOL,
        site: apiHost(d.env),
        values: { [KEY_NAME]: answer.json.key },
        env: d.env,
      });
      d.out(
        `✓ Signed in${answer.json.login ? ` as ${String(answer.json.login)}` : ""}. This machine now sends build metrics to ${apiHost(d.env)}.`,
      );
      return 0;
    }
    const error = String(answer.json.error ?? "");
    if (error === "authorization_pending") continue;
    if (error === "slow_down") {
      interval += 5000;
      continue;
    }
    if (error === "access_denied") {
      d.err(
        `✗ ${String(answer.json.message ?? "lunamill.ai is not open to this account yet.")}`,
      );
      return 1;
    }
    if (error === "expired_token") break;
    d.err(
      `✗ ${apiUrl(d.env)} refused the sign-in (${answer.status}${error ? `, ${error}` : ""}).`,
    );
    return 1;
  }
  d.err(
    "✗ The code expired before it was confirmed. Run lunamill login again.",
  );
  return 1;
}

export async function logout(d: Deps): Promise<number> {
  const site = apiHost(d.env);
  const found = telemetryKey({ ...d.env, [KEY_NAME]: "" });
  if (found)
    try {
      await post(d, "/v1/keys/revoke", {}, found.key);
    } catch {
      // The key is forgotten here either way; the dashboard can revoke it.
    }
  const removed = removeCredential({ tool: KEY_TOOL, site, env: d.env });
  d.out(
    removed
      ? `Signed out of ${site}. This machine sends nothing now.`
      : `This machine was not signed in to ${site}.`,
  );
  return 0;
}

export async function telemetry(argv: string[], d: Deps): Promise<number> {
  const spool = new Spool(spoolDir(d.env));
  switch (argv[0]) {
    case "status": {
      const off = turnedOff(d.env);
      const key = telemetryKey(d.env);
      const state = spool.state();
      const loads =
        !off && key
          ? await d.load().then(
              () => true,
              () => false,
            )
          : true;
      d.out(
        off
          ? `Off: ${off}.`
          : !key
            ? "Off: no key. Run lunamill login."
            : !loads
              ? "On, but @lunamill-ai/telemetry can't be loaded, so no event is recorded. Run npm ci in the Lunamill checkout, or reinstall Lunamill."
              : state.notRecorded
                ? `On, but the last event was not recorded: ${state.notRecorded}.`
                : `On: sending to ${apiUrl(d.env)}, with the key from ${key.source === "env" ? KEY_NAME : "lunamill login"}.`,
      );
      d.out(`Waiting to send: ${spool.list().length} events.`);
      if (state.lastSent) d.out(`Last sent: ${state.lastSent}.`);
      if (state.lastError) d.out(`Last error: ${state.lastError}.`);
      if (state.next > d.now())
        d.out(`Next try: ${new Date(state.next).toISOString()}.`);
      return 0;
    }
    case "show":
      for (const q of spool.list()) d.out(JSON.stringify(q.event));
      return 0;
    case "flush": {
      const key = telemetryKey(d.env);
      if (turnedOff(d.env) || !key) {
        d.err("✗ Telemetry is off. lunamill telemetry status says why.");
        return 1;
      }
      const sent = await send(
        {
          spool,
          url: apiUrl(d.env),
          key: key.key,
          version: installedVersion(),
          now: d.now,
          fetch: d.fetch,
          timeoutMs: 30_000,
        },
        true,
      );
      if (sent.state === "failed") {
        d.err(`✗ ${sent.reason}. Sent ${sent.sent} before it.`);
        return 1;
      }
      d.out(
        sent.state === "sent"
          ? `Sent ${sent.events} events.`
          : "Nothing to send.",
      );
      return 0;
    }
    default:
      d.err("Usage: lunamill telemetry status|show|flush");
      return 2;
  }
}

export async function run(
  command: "login" | "logout" | "telemetry",
  argv: string[],
  given: Partial<Deps> = {},
): Promise<number> {
  const d = { ...defaults(), ...given };
  if (command === "login") return login(d);
  if (command === "logout") return logout(d);
  return telemetry(argv, d);
}
