## ADDED Requirements

### Requirement: The install page and the pages around it

Lunamill SHALL behave as this line says: When this ships, `docs/get-started/install.md` is the page under "The install page" in Proposed docs, and each other page under "The other pages that change" reads as that list says.

#### Scenario: The install page and the pages around it

- **WHEN** this ships
- **THEN** `docs/get-started/install.md` is the page under "The install page" in Proposed docs, and each other page under "The other pages that change" reads as that list says.

### Requirement: No page gives the npm install

Lunamill SHALL behave as this line says: No page under `docs/`, nor `README.md`, names `npm install -g @lunamill-ai/lunamill`, except `docs/get-started/install.md`'s `npm uninstall -g @lunamill-ai/lunamill` for a machine that installed with npm.

#### Scenario: No page gives the npm install

- **WHEN** a reader opens the docs
- **THEN** No page under `docs/`, nor `README.md`, names `npm install -g @lunamill-ai/lunamill`, except `docs/get-started/install.md`'s `npm uninstall -g @lunamill-ai/lunamill` for a machine that installed with npm.

### Requirement: The pages that link Node's download

Lunamill SHALL behave as this line says: The only pages that link Node's download page are `docs/get-started/install.md`, the pages under `docs/integrations/` for a tool that needs Node, and `docs/developing.md`.

#### Scenario: The pages that link Node's download

- **WHEN** a reader opens the docs
- **THEN** The only pages that link Node's download page are `docs/get-started/install.md`, the pages under `docs/integrations/` for a tool that needs Node, and `docs/developing.md`.

### Requirement: The platforms Lunamill runs on

Lunamill SHALL behave as this line says: `docs/about/limitations.md` says Lunamill runs on macOS and Linux, and on Windows only through WSL, with a native Windows build marked _Planned_, and "What is built" in `docs/developing.md` has that row, _Planned_, and a row for the single file, working.

#### Scenario: The platforms Lunamill runs on

- **WHEN** a reader opens `docs/about/limitations.md` or "What is built"
- **THEN** `docs/about/limitations.md` says Lunamill runs on macOS and Linux, and on Windows only through WSL, with a native Windows build marked _Planned_, and "What is built" in `docs/developing.md` has that row, _Planned_, and a row for the single file, working.
