// Local Windows preview using Webpack when Turbopack cannot resolve sandbox paths.
import next from 'next';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
process.env.__NEXT_NODE_NATIVE_TS_LOADER_ENABLED = 'true';
process.env.NEXT_PUBLIC_BASE_PATH = '';
const app = next({ dev: true, webpack: true, dir: fileURLToPath(new URL('../', import.meta.url)), hostname: '127.0.0.1', port: 3000 });
await app.prepare();
const server = http.createServer(app.getRequestHandler());
server.on('upgrade', app.getUpgradeHandler());
server.on('error', error => { console.error(error); process.exit(1); });
server.listen(3000, '127.0.0.1', () => console.log('\nOtevrete http://127.0.0.1:3000/\nToto okno nechte otevrene. Ukonceni: Ctrl+C.\n'));
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, async () => { server.close(); await app.close(); process.exit(0); });
