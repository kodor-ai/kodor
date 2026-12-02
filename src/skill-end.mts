// `lunamill skill end NAME`, the line a skill runs as its last step. It
// does nothing: the transcript's record of the call is the mark that the
// skill ended, which a session's send reads. So it reads and writes
// nothing, and needs no settings.
const USAGE = "Usage: lunamill skill end NAME";

export function run(argv: string[]): number {
  if (argv.length !== 1 || !argv[0]) {
    console.error(USAGE);
    return 2;
  }
  console.log(`ended ${argv[0]}`);
  return 0;
}
