#!/usr/bin/env node

import path from "node:path";
import { installPlugin, type Host } from "./install.js";
import { uninstallPlugin } from "./uninstall.js";
import { runDoctor } from "./doctor.js";

type Command = "install" | "doctor" | "uninstall";

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const invokedAs = path.basename(process.argv[1] ?? "");
  const defaultCommand: Command | null = invokedAs === "mae-install" ? "install" : null;

  const command = resolveCommand(argv[0], defaultCommand);
  const options = parseOptions(command === defaultCommand ? argv : argv.slice(1));
  const target = path.resolve(options.target ?? process.cwd());

  if (command === "install") {
    await installPlugin({
      force: options.force,
      host: options.host,
      target
    });
    return;
  }

  if (command === "doctor") {
    process.exitCode = await runDoctor(target);
    return;
  }

  await uninstallPlugin(target);
}

function resolveCommand(firstArg: string | undefined, fallback: Command | null): Command {
  if (firstArg === "install" || firstArg === "doctor" || firstArg === "uninstall") {
    return firstArg;
  }
  if (fallback !== null) {
    return fallback;
  }
  printUsage();
  process.exit(1);
}

function parseOptions(args: string[]): { force: boolean; host: Host; target?: string } {
  let host: Host = "claude";
  let target: string | undefined;
  let force = false;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--host") {
      host = parseHost(args[index + 1]);
      index += 1;
      continue;
    }
    if (arg === "--target") {
      target = args[index + 1];
      index += 1;
      continue;
    }
    if (arg === "--force") {
      force = true;
      continue;
    }
    if (arg === "--help" || arg === "-h") {
      printUsage();
      process.exit(0);
    }
  }

  return { force, host, target };
}

function parseHost(value: string | undefined): Host {
  if (value === "claude" || value === "codex" || value === "all") {
    return value;
  }
  throw new Error(`Unsupported host: ${value ?? "<missing>"}`);
}

function printUsage(): void {
  console.log("plugin-multiagent <install|doctor|uninstall> [--host claude|codex|all] [--target /path/to/repo] [--force]");
  console.log("mae-install [--host claude|codex|all] [--target /path/to/repo] [--force]");
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exit(1);
});
