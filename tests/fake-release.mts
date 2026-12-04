// Loaded with `--import` into a launcher a test starts: answers what it
// downloads from the file FAKE_RELEASE names, so no test reaches the
// network. An address the file does not list answers 404.
import { readFileSync } from "node:fs";

type Answer = { status: number; body?: string; file?: string };
const answers = JSON.parse(
  readFileSync(process.env.FAKE_RELEASE!, "utf8"),
) as Record<string, Answer>;

globalThis.fetch = async (url) => {
  const answer = answers[String(url)] ?? { status: 404 };
  const body = answer.file ? readFileSync(answer.file) : (answer.body ?? "");
  return new Response(answer.status === 200 ? body : null, {
    status: answer.status,
  });
};
