// What doctor and init say about the copy of Lunamill on the machine.
import { describe, expect, it } from "vitest";
import { line } from "../src/doctor.mts";
import { INSTALL_COMMAND } from "../src/lib/docs-page.mts";
import {
  machineVersion,
  machineVersionLine,
} from "../src/lib/machine-version.mts";
import { into } from "./printed";

describe("machineVersion", () => {
  it("is the single file's own version, where it is the machine's copy", () => {
    expect(machineVersion({}, true, "0.3.0")).toBe("0.3.0");
  });

  it("is the version the machine's copy handed over, in the version a repository names", () => {
    expect(
      machineVersion({ LUNAMILL_INSTALLED_VERSION: "0.3.0" }, true, "0.2.0"),
    ).toBe("0.3.0");
  });

  it("is none run from source, whatever a launcher handed over", () => {
    expect(
      machineVersion({ LUNAMILL_INSTALLED_VERSION: "0.3.0" }, false, "0.3.0"),
    ).toBeNull();
  });

  it("is none where a checkout's launcher handed over, whose version is no release", () => {
    expect(
      machineVersion(
        { LUNAMILL_INSTALLED_VERSION: "0.0.0-development" },
        true,
        "0.2.0",
      ),
    ).toBeNull();
  });

  it("is none in a single file built from a checkout, which is no release", () => {
    expect(machineVersion({}, true, "0.0.0-development")).toBeNull();
  });
});

describe("machineVersionLine", () => {
  function printed(installed: string | null, newest: string | Error) {
    const lines: string[] = [];
    const colored: string[] = [];
    const check = machineVersionLine(installed, newest);
    if (check) into(lines, colored)(line(check));
    return { check, plain: lines[0], colored: colored[0] };
  }

  it("says a newer release is out, and gives the install command, in cyan as every command to run is", () => {
    const { plain, colored } = printed("0.2.0", "0.3.0");

    expect(plain).toBe(
      "? This machine's lunamill is 0.2.0, and 0.3.0 is released. Run: curl -fsSL https://github.com/lunamill-ai/lunamill/releases/latest/download/install.sh | sh",
    );
    expect(colored).toBe(
      `{yourTurn:?} This machine's lunamill is 0.2.0, and 0.3.0 is released. Run: {copy:${INSTALL_COMMAND}}`,
    );
  });

  it("says the machine's copy is the newest release", () => {
    expect(printed("0.3.0", "0.3.0").plain).toBe(
      "✓ This machine's lunamill is 0.3.0, the newest release",
    );
  });

  it("says why the newest release could not be read", () => {
    expect(printed("0.2.0", new Error("gh is not signed in")).plain).toBe(
      "? This machine's lunamill is 0.2.0. The newest release could not be read: gh is not signed in",
    );
  });

  it("never fails doctor", () => {
    expect(
      [
        printed("0.2.0", "0.3.0"),
        printed("0.3.0", "0.3.0"),
        printed("0.2.0", new Error("no")),
      ].map((p) => p.check!.state),
    ).toEqual(["unknown", "pass", "unknown"]);
  });

  it("says nothing run from source, where the machine has no copy to name", () => {
    expect(printed(null, "0.3.0").check).toBeNull();
  });
});
