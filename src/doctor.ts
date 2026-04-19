import { readFile } from "node:fs/promises";
import path from "node:path";

interface ManagedFile {
  path: string;
}

interface InstallState {
  files: ManagedFile[];
}

export async function runDoctor(target: string): Promise<number> {
  const repoRoot = path.resolve(target);
  const statePath = path.join(repoRoot, ".subagent-evals-plugin-multiagent/state.json");
  let state: InstallState;
  try {
    state = JSON.parse(await readFile(statePath, "utf8")) as InstallState;
  } catch {
    console.error("No plugin install state found. Run install first.");
    return 1;
  }

  const missing: string[] = [];
  for (const file of state.files) {
    try {
      await readFile(path.join(repoRoot, file.path), "utf8");
    } catch {
      missing.push(file.path);
    }
  }

  if (missing.length === 0) {
    console.log(`Doctor OK: ${state.files.length} plugin-managed files found.`);
    return 0;
  }

  console.error("Doctor found missing files:");
  for (const file of missing) {
    console.error(`- ${file}`);
  }
  return 1;
}
