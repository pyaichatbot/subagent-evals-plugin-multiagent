import { access, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

export type Host = "claude" | "codex" | "all";

export interface InstallOptions {
  force?: boolean;
  host: Host;
  target: string;
}

interface ManagedFile {
  path: string;
  sha256: string;
}

interface InstallState {
  host: Host;
  installed_at: string;
  files: ManagedFile[];
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const templatesDir = path.resolve(__dirname, "../src/templates");
const stateDirName = ".subagent-evals-plugin-multiagent";
const stateFileName = "state.json";

export async function installPlugin(options: InstallOptions): Promise<void> {
  const target = path.resolve(options.target);
  await mkdir(target, { recursive: true });

  const files = new Map<string, string>();
  await collectSharedFiles(target, files, options.force === true);

  if (options.host === "claude" || options.host === "all") {
    await collectHostFiles(target, "claude", files, options.force === true);
  }

  if (options.host === "codex" || options.host === "all") {
    await collectHostFiles(target, "codex", files, options.force === true);
  }

  const statePath = path.join(target, stateDirName, stateFileName);
  await mkdir(path.dirname(statePath), { recursive: true });

  const state: InstallState = {
    host: options.host,
    installed_at: new Date().toISOString(),
    files: []
  };

  for (const [relativePath, content] of files.entries()) {
    const absolutePath = path.join(target, relativePath);
    await mkdir(path.dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, content, "utf8");
    state.files.push({
      path: relativePath,
      sha256: sha256(content)
    });
  }

  await writeFile(statePath, JSON.stringify(state, null, 2) + "\n", "utf8");

  printNextSteps(target, options.host, state.files.map((file) => file.path));
}

async function collectSharedFiles(target: string, files: Map<string, string>, force: boolean): Promise<void> {
  await copyTemplateDirectory(path.join(templatesDir, "cases"), path.join(target, "cases"), files, force, target);

  const primaryConfig = path.join(target, "subagent-evals.config.yaml");
  const fallbackConfig = path.join(target, "subagent-evals.plugin-multiagent.yaml");
  const templateConfig = await readFile(path.join(templatesDir, "subagent-evals.config.yaml"), "utf8");

  if (await pathExists(primaryConfig)) {
    const fallbackRelative = path.relative(target, fallbackConfig);
    files.set(fallbackRelative, templateConfig);
  } else {
    files.set("subagent-evals.config.yaml", templateConfig);
  }
}

async function collectHostFiles(
  target: string,
  host: Exclude<Host, "all">,
  files: Map<string, string>,
  force: boolean
): Promise<void> {
  const hostRoot = path.join(templatesDir, host);
  await copyTemplateDirectory(hostRoot, target, files, force, target);
}

async function copyTemplateDirectory(
  sourceDir: string,
  targetRoot: string,
  files: Map<string, string>,
  force: boolean,
  repoRoot: string
): Promise<void> {
  const pending = [sourceDir];
  while (pending.length > 0) {
    const current = pending.pop()!;
    const entries = await readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const entryPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        pending.push(entryPath);
        continue;
      }

      const relativeFromCopiedRoot = path.relative(sourceDir, entryPath);
      const destination = path.join(targetRoot, relativeFromCopiedRoot);
      const relativeToRepo = path.relative(repoRoot, destination);
      if (!force && (await pathExists(destination))) {
        continue;
      }

      files.set(relativeToRepo, await readFile(entryPath, "utf8"));
    }
  }
}

async function pathExists(candidate: string): Promise<boolean> {
  try {
    await access(candidate);
    return true;
  } catch {
    return false;
  }
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function printNextSteps(target: string, host: Host, files: string[]): void {
  const configPath = files.find((file) => file.endsWith(".config.yaml")) ?? "subagent-evals.config.yaml";
  console.log(`Installed plugin-multiagent templates into ${target}`);
  console.log(`Host: ${host}`);
  console.log("Created files:");
  for (const file of files) {
    console.log(`- ${file}`);
  }
  console.log("Next steps:");
  console.log(`1. Review the generated host files and adapt them to your repo.`);
  console.log(`2. Install subagent-evals in this repo if it is not already available.`);
  console.log(`3. Run: subagent-evals lint --config ${configPath}`);
  console.log(`4. Run: plugin-multiagent doctor --target ${target}`);
}
