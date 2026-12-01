import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStaticServer } from './server.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(rootDir, 'public');
const port = Number(process.env.PORT || 4173);

const server = createStaticServer(publicDir);
server.listen(port, () => {
  console.log(`[preview] http://localhost:${port}`);
});
