# Example settings files

Three whole settings files to start from. The skills, agents, and
scripts they name must exist in your repository for
`lunamill config check` to pass.

## A web application with its own reviewers

An online store with a builder for new API endpoints, reviewers of its
own, and Lunamill's UI reviewer. Components, styles, docs, and tests
merge unread, except checkout and consent.

```yaml
# $schema: https://raw.githubusercontent.com/lunamill-ai/lunamill/main/settings.schema.json
version: 1
repository: harbor-goods/storefront

tickets:
  board: 1
  columns:
    backlog: Backlog
    refining: In refinement
    ready: Ready
    building: In progress
    review: In review
    done: Done

code-host:
  type: github
  branch-name: "{ticket}"

builds:
  trigger: own-server

specs: openspec

commands:
  before-cloud-session:
    - npx playwright install --with-deps chromium
  before-commit:
    - npm run -s format:check
    - npx tsc --noEmit
    - npm run -s lint
  gate:
    - npm run check
  test-one: npx vitest run $FILE -t "$NAME"

plugins:
  build:
    builders:
      - skill: add-endpoint
        labels:
          - new-endpoint
    reviewers:
      - agent: migration-reviewer
        files:
          - db/migrations/**
      - agent: accessibility-reviewer
        files:
          - src/components/**
      - agent: lunamill-ui-reviewer
        files:
          - src/components/**
          - src/styles/**

site:
  start: npm run build && npx serve out -p $PORT
  url: http://localhost:$PORT

merge:
  automatic:
    allow:
      - docs/**
      - src/components/**
      - src/styles/**
      - public/**
      - tests/**
    deny:
      - src/components/checkout/**
      - src/components/consent/**
    commands:
      - node scripts/public-api-changed.mjs

pr-review: true
```

## A small website

A marketing site with a board and the defaults, so a build starts only
when someone runs `/lunamill-build N` in a
[session](../glossary.md#session).

```yaml
# $schema: https://raw.githubusercontent.com/lunamill-ai/lunamill/main/settings.schema.json
version: 1
repository: riverbend-studio/site

tickets:
  board: 4
  columns:
    backlog: Backlog
    refining: In refinement
    ready: Ready
    building: In progress
    review: In review
    done: Done

code-host:
  type: github
  branch-name: "{ticket}"

commands:
  before-commit:
    - npm run lint
  gate:
    - npm run lint
    - npm run typecheck
    - npm test
```

## A project that isn't JavaScript

A PHP library. Its `CLAUDE.md` tells a session in the cloud to copy what
`before-cloud-session` installed with `cp -R vendor ../work/`
([`commands.before-cloud-session`](commands.md#commandsbefore-cloud-session)). Docs merge
unread, and a reviewer of its own reads changes to its public API.

```yaml
# $schema: https://raw.githubusercontent.com/lunamill-ai/lunamill/main/settings.schema.json
version: 1
repository: northwind-php/ledger

tickets:
  board: 2
  columns:
    backlog: Backlog
    refining: In refinement
    ready: Ready
    building: In progress
    review: In review
    done: Done

code-host:
  type: github
  branch-name: "{ticket}"

cloud:
  allowed-hosts:
    - repo.packagist.org

commands:
  before-cloud-session:
    - composer install --no-interaction
  before-commit:
    - composer lint
  gate:
    - composer lint
    - composer analyse
    - composer test
  test-one: vendor/bin/phpunit $FILE ${NAME:+--filter "$NAME"}
  relock: composer update --lock

plugins:
  build:
    reviewers:
      - agent: api-compatibility-reviewer
        files:
          - src/**

merge:
  automatic:
    allow:
      - docs/**
    deny:
      - docs/security/**
```
