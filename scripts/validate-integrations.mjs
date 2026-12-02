import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const catalog = JSON.parse(readFileSync("integrations/catalog.json", "utf8"));
const gitmodules = readFileSync(".gitmodules", "utf8");
const sections = [...gitmodules.matchAll(/\[submodule "([^"]+)"\]\s+path = ([^\n]+)\s+url = ([^\n]+)/g)];
const byPath = new Map(sections.map(([, name, path, url]) => [path.trim(), { name, url: url.trim() }]));
const failures = [];

for (const project of catalog.projects) {
  const entry = byPath.get(project.path);
  if (!entry || entry.url !== `https://github.com/${project.repo}.git`) {
    failures.push(`Missing or mismatched .gitmodules entry: ${project.path}`);
    continue;
  }

  const treeEntry = execFileSync("git", ["ls-tree", "HEAD", project.path], { encoding: "utf8" }).trim();
  const match = treeEntry.match(/^160000 commit ([0-9a-f]{40})\t/);
  if (!match) failures.push(`Not a pinned submodule gitlink: ${project.path}`);
  else if (match[1] !== project.sourceCommit) failures.push(`Catalog pin does not match gitlink: ${project.path}`);
}

if (byPath.size !== catalog.projects.length) failures.push("Catalog and .gitmodules entry counts differ.");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Validated ${catalog.projects.length} pinned integrations.`);
}
