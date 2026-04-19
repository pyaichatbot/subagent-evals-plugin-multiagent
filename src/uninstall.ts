import { readFile, rm, unlink } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

interface ManagedFile {
  path: string;
  sha256: string;
}

interface InstallState {
  files: ManagedFile[];
}

export async function uninstallPlugin(target: string): Promise<void> {
  const repoRoot = path.resolve(target);
  const statePath = path.join(repoRoot, ".subagent-evals-plugin-multiagent/state.json");
  const raw = await readFile(statePath, "utf8");
  const state = JSON.parse(raw) as InstallState;

  for (const file of state.files) {
    const absolutePath = path.join(repoRoot, file.path);
    try {
      const current = await readFile(absolutePath, "utf8");
      if (sha256(current) !== file.sha256) {
        console.warn(`Skipping modified file: ${file.path}`);
        continue;
      }
      await unlink(absolutePath);
    } catch {
      // Skip missing files.
    }
  }

  await rm(path.join(repoRoot, ".subagent-evals-plugin-multiagent"), {
    force: true,
    recursive: true
  });

  console.log(`Removed plugin-managed files from ${repoRoot}`);
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}
