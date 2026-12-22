const { spawn } = require("child_process");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const serverDir = path.join(rootDir, "server");
const clientDir = path.join(rootDir, "client", "vite-project");

function prefixStream(stream, label, target) {
  let buffer = "";
  stream.on("data", (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (line.length > 0) target.write(`[${label}] ${line}\n`);
    }
  });
  stream.on("end", () => {
    if (buffer.length > 0) target.write(`[${label}] ${buffer}\n`);
  });
}

function startProcess(command, cwd, label) {
  const child = spawn(command, {
    cwd,
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  prefixStream(child.stdout, label, process.stdout);
  prefixStream(child.stderr, label, process.stderr);
  return child;
}

const serverProc = startProcess("node server.js", serverDir, "SERVER");
const clientProc = startProcess("npm run dev", clientDir, "CLIENT");

let shuttingDown = false;

function stopChild(child) {
  if (!child || child.killed || child.exitCode !== null) return;
  if (process.platform === "win32" && child.pid) {
    spawn(`taskkill /pid ${child.pid} /T /F`, { shell: true, stdio: "ignore" });
  } else {
    child.kill("SIGTERM");
  }
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  stopChild(serverProc);
  stopChild(clientProc);
  setTimeout(() => process.exit(code), 150);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

serverProc.on("exit", (code) => {
  if (!shuttingDown) {
    console.error(`[SERVER] exited with code ${code ?? 0}`);
    shutdown(code ?? 1);
  }
});

clientProc.on("exit", (code) => {
  if (!shuttingDown) {
    console.error(`[CLIENT] exited with code ${code ?? 0}`);
    shutdown(code ?? 1);
  }
});
