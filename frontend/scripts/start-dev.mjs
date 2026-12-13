import net from "node:net";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, "..");
const backendDir = path.resolve(frontendDir, "..", "backend");
const pythonExe = path.join(backendDir, ".venv", "Scripts", "python.exe");

function isPortOpen(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(600);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => {
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function waitForBackend(timeoutMs = 15000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await isPortOpen(8000)) return true;
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

async function main() {
  let backendProc = null;
  const alreadyRunning = await isPortOpen(8000);

  if (!alreadyRunning) {
    console.log("[HireFlow] Starting Django REST API on http://127.0.0.1:8000 ...");
    backendProc = spawn(pythonExe, ["manage.py", "runserver", "127.0.0.1:8000"], {
      cwd: backendDir,
      stdio: "inherit",
    });
    const ready = await waitForBackend();
    if (ready) {
      console.log("[HireFlow] Django API is ready on http://127.0.0.1:8000");
    } else {
      console.warn("[HireFlow] Django API did not respond on 8000 within 15s; continuing with Vite.");
    }
  } else {
    console.log("[HireFlow] Django API already running on http://127.0.0.1:8000");
  }

  const viteBin = path.join(frontendDir, "node_modules", "vite", "bin", "vite.js");
  const viteProc = spawn(process.execPath, [viteBin], {
    cwd: frontendDir,
    stdio: "inherit",
  });

  const shutdown = () => {
    if (backendProc && !backendProc.killed) backendProc.kill();
    if (!viteProc.killed) viteProc.kill();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  viteProc.on("exit", (code) => {
    if (backendProc && !backendProc.killed) backendProc.kill();
    process.exit(code ?? 0);
  });
}

main();
