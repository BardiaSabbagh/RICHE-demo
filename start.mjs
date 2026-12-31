// Starts the site on this computer only and opens it in the browser.
// If anything in the project changed since the last build, it builds again first.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const url = "http://localhost:3210";
const next = join(root, "node_modules", "next", "dist", "bin", "next");
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
process.chdir(root);

const running = () =>
  fetch(url + "/catalog.json", { signal: AbortSignal.timeout(2500) }).then(
    (r) => r.ok,
    () => false,
  );
const open = () => {
  if (!process.env.NO_OPEN) spawn("cmd", ["/c", "start", "", url], { stdio: "ignore", detached: true }).unref();
};
const newest = (p) => {
  const s = statSync(p);
  if (!s.isDirectory()) return s.mtimeMs;
  return Math.max(0, ...readdirSync(p).map((f) => newest(join(p, f))));
};
const run = (args) => {
  const r = spawnSync(process.execPath, args, { stdio: "inherit", env });
  if (r.status) process.exit(r.status);
};

if (await running()) {
  console.log("RICHE is already running: " + url);
  open();
  process.exit(0);
}

if (!existsSync(next)) {
  console.log("First run: installing, this needs the internet...");
  if (spawnSync("npm install", { stdio: "inherit", shell: true, env }).status) process.exit(1);
}

const stamp = join(root, ".next", "BUILD_ID");
const sources = ["src", "public", "next.config.ts", "package.json"].map((p) => join(root, p)).filter(existsSync);
if (!existsSync(stamp) || Math.max(...sources.map(newest)) > statSync(stamp).mtimeMs) {
  console.log("Building the site, about half a minute...");
  run([next, "build"]);
}

const server = spawn(process.execPath, [next, "start", "-H", "127.0.0.1", "-p", "3210"], { stdio: "inherit", env });
server.on("exit", (code) => process.exit(code ?? 0));

for (let i = 0; i < 100; i++) {
  if (await running()) {
    console.log("\n  RICHE is open: " + url + "\n  Close this window to stop it.\n");
    open();
    break;
  }
  await new Promise((r) => setTimeout(r, 300));
}
