import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createStaticServer } from './server.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(rootDir, 'public');
const buildScript = path.join(rootDir, 'src', 'build.mjs');
const port = Number(process.env.PORT || 4173);

function runBuild() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [buildScript], { cwd: rootDir, stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`build exited with code ${code}`));
    });
  });
}

await runBuild();

const server = createStaticServer(publicDir);
server.listen(port, () => {
  console.log(`[dev] http://localhost:${port}`);
  console.log('[dev] watching content/ and src/');
});

let building = false;
let pending = false;
let timer = null;

async function rebuild() {
  if (building) {
    pending = true;
    return;
  }
  building = true;
  try {
    console.log('[dev] change detected, rebuilding...');
    await runBuild();
  } catch (error) {
    console.error('[dev] build failed');
    console.error(error);
  } finally {
    building = false;
    if (pending) {
      pending = false;
      void rebuild();
    }
  }
}

function schedule() {
  clearTimeout(timer);
  timer = setTimeout(() => void rebuild(), 120);
}

const watchers = [];
for (const dir of [path.join(rootDir, 'content'), path.join(rootDir, 'src')]) {
  try {
    watchers.push(fs.watch(dir, { recursive: true }, schedule));
  } catch {
    watchers.push(fs.watch(dir, schedule));
  }
}

function shutdown() {
  for (const watcher of watchers) watcher.close();
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
