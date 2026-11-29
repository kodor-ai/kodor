# Specs

Each change your users will see is built from a Spec in its ticket, and
its pull request names the test that checks each Spec line. A spec tool,
if you turn one on, also keeps a copy in your repository.

## What you get

### A change your users will see

A change that adds or alters behavior someone can see, and isn't
[small](../workflow/build.md#sizing-the-work-to-the-change), gets the
`spec` label. Refinement writes three parts into its ticket, after your own
text:

- **Spec:** numbered "When this, then that" lines, such as "3. When a
  visitor sends the form with no email, the form still sends." To change
  one, name its number when refinement asks, such as "3: and when the email
  is not valid, it says so."
- **Design:** where the change goes and the cases it must handle.
- **Tasks:** the steps to build it, each naming the test that checks it.

The design and tasks sit in a collapsed "For the builder" section, so you
read the Spec and approve the ticket as any other. Every other ticket,
such as a bug fix, has acceptance criteria instead.

## Turn it on

The Spec in the ticket needs nothing turned on. To keep a copy of each
Spec in your repository too, choose a spec tool when `lunamill init` asks
"Which spec tool do you use?", or write the line under
[Its settings](#its-settings) and run `lunamill init` again.

**It worked when** init prints that it installed the spec tool, and your
`package.json` lists it.

## Its settings

```yaml
specs: openspec # each build also writes its ticket's Spec into openspec/specs/
```

Without it, or with [`specs: none`](../reference/settings/specs.md#specs),
the default, the ticket is the only copy.

## When something goes wrong

What fails is the spec tool's step:
[When something goes wrong](../integrations/openspec.md#when-something-goes-wrong)
on its page says what to do.

## On your tools

- [OpenSpec](../integrations/openspec.md)
