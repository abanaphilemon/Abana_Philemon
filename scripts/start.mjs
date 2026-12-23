import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const root = process.cwd();
if (!fs.existsSync(path.join(root, "node_modules")) || !fs.existsSync(path.join(root, "node_modules/vite"))) {
  console.error("Dependencies are missing. Please run: npm install\nThen run this script again.");
  process.exit(1);
}
if (!fs.existsSync(path.join(root, ".git"))) {
  console.log("Note: this folder is not a Git repository yet. You can still edit content locally; publishing to GitHub requires Git setup (see BEGINNER_GUIDE.md).");
}
const kids = [
  { name: "public site", cmd: process.platform === "win32" ? "npm.cmd" : "npm", args: ["run", "dev"] },
  { name: "local dashboard", cmd: process.platform === "win32" ? "npm.cmd" : "npm", args: ["run", "admin"] },
];
const children = kids.map(k => {
  const c = spawn(k.cmd, k.args, { cwd: root, stdio: "inherit", shell: false });
  c.on("exit", code => { if (code && !shutting) console.error(`${k.name} exited with code ${code}`); });
  return c;
});
let shutting = false;
const stop = () => {
  if (shutting) return; shutting = true;
  console.log("\nStopping both services…");
  children.forEach(c => c.kill());
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
console.log("Public site: http://localhost:5173   |   Local dashboard: http://127.0.0.1:4321   |   Press Ctrl+C to stop both.");
