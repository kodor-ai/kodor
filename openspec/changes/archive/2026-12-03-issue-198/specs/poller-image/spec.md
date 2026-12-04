## MODIFIED Requirements

### Requirement: The image is published

Lunamill SHALL behave as this line says: When a version is released, the release workflow publishes `ghcr.io/lunamill-ai/lunamill-poller` tagged with the version and `latest`, built from that version's `lunamill-linux-x64` on a slim Linux image with no Node, and its command is `lunamill poller`.

#### Scenario: The image is published

- **WHEN** a version is released
- **THEN** the release workflow publishes `ghcr.io/lunamill-ai/lunamill-poller` tagged with the version and `latest`, built from that version's `lunamill-linux-x64` on a slim Linux image with no Node, and its command is `lunamill poller`.
