import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = join(root, "dist");
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" });
const manifest = [
  "LICENSE", "NOTICE", "LICENSES/Apache-2.0.txt", "SKILL.md", "scripts/codex-bridge.mjs",
  "references/brief-templates.md", "references/model-routing.md", "references/review-and-land.md",
  "schemas/backend-task.schema.json", "schemas/review-output.schema.json",
];
if (git("status", "--porcelain", "--", ...manifest, "package.json", "tools/package.mjs").trim()) {
  throw new Error("Commit package inputs before building. Archives use the HEAD revision.");
}
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error("Expected a numeric release version");
mkdirSync(dist, { recursive: true });
const name = `antigravity-codex-v${version}.zip`;
const target = join(dist, name);
git("archive", "--format=zip", "--prefix=antigravity-codex/", "-o", target, "HEAD", "--", ...manifest);
const hash = createHash("sha256").update(readFileSync(target)).digest("hex");
const checksum = `${hash}  ${name}\n`;
writeFileSync(`${target}.sha256`, checksum);
process.stdout.write(checksum);
