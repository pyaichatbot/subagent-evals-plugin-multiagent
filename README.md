# `@subagent-evals/plugin-multiagent`

Scaffold the `multiagent-cli` workflow pack into a target repository without turning the plugin into a runtime manager.

This package copies host-specific templates, writes a conservative `subagent-evals` config, records what it created, and leaves execution to the user.

## Supported hosts

- `claude`
- `codex`
- `all`

## Install

```bash
npx @subagent-evals/plugin-multiagent install --host claude
```

The package also exposes convenience aliases:

```bash
npx @subagent-evals/plugin-multiagent doctor
npx mae-install --host codex
npx plugin-multiagent uninstall
```

## What it writes

- Claude:
  - `.claude/agents/*.md`
  - `.claude/commands/*.md`
  - `.claude/settings.json`
- Codex:
  - `AGENTS.md`
  - `.codex/agents/*.md`
- Shared:
  - `cases/*.yaml`
  - `subagent-evals.config.yaml` or `subagent-evals.plugin-multiagent.yaml`
  - `.subagent-evals-plugin-multiagent/state.json`

## Conservative config behavior

- If `subagent-evals.config.yaml` does not exist, the installer writes it.
- If `subagent-evals.config.yaml` already exists, the installer leaves it alone and writes `subagent-evals.plugin-multiagent.yaml` as a sidecar config instead.

## Commands

### `install`

```bash
npx @subagent-evals/plugin-multiagent install --host claude --target /path/to/repo
```

Options:

- `--host claude|codex|all`
- `--target /path/to/repo`
- `--force` overwrites plugin-managed files

### `doctor`

```bash
npx @subagent-evals/plugin-multiagent doctor --target /path/to/repo
```

Checks for expected scaffolded files and prints missing paths.

### `uninstall`

```bash
npx @subagent-evals/plugin-multiagent uninstall --target /path/to/repo
```

Removes only files created by the plugin and skips files whose contents were changed after install.

## Source of truth

The templates are derived from the standalone `multiagent-cli` workflow pack, but this repo is intentionally self-contained. Release automation can later sync template changes from the workflow repo into this package.
