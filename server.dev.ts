import { spawn } from "node:child_process";

const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";

function run(cmd: string, args: string[], name: string) {
  console.log(`[${name}] Starting: ${cmd} ${args.join(" ")}`);
  const p = spawn(cmd, args, { stdio: "inherit", shell: false });

  p.on("exit", (code) => {
    if (code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
      process.exit(code ?? 1);
    }
  });

  p.on("error", (err) => {
    console.error(`[${name}] Process error:`, err);
    process.exit(1);
  });

  return p;
}

console.log("🚀 Starting development servers...");
const nextProc = run(npmCmd, ["run", "dev"], "Next.js");
let wsProc: ReturnType<typeof spawn> | null = null;

setTimeout(() => {
  wsProc = run(npxCmd, ["tsx", "server.ws.ts"], "WebSocket");
}, 2000);

function cleanup() {
  console.log("\n🛑 Shutting down servers...");
  nextProc.kill("SIGTERM");
  wsProc?.kill("SIGTERM");
  setTimeout(() => process.exit(0), 500);
}

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
