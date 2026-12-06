import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';
import preact from '@preact/preset-vite';

// Runs the files in /api during `npm run dev`, the same way Vercel runs them in production
// (Web-standard Request -> Response handlers), so local testing needs no extra tools.
function apiDev(): Plugin {
  return {
    name: 'api-dev',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res, next) => {
        const m = req.url?.match(/^\/api\/([a-z-]+)/);
        if (!m) return next();
        try {
          const mod: any = await server.ssrLoadModule(`/api/${m[1]}.ts`);
          const handler = mod[req.method || 'GET'];
          if (!handler) { res.statusCode = 405; return res.end(); }
          const chunks: Buffer[] = [];
          for await (const c of req) chunks.push(c as Buffer);
          const headers = new Headers();
          Object.entries(req.headers).forEach(([k, v]) => v && headers.set(k, Array.isArray(v) ? v.join(',') : v));
          const r: Response = await handler(new Request(`http://${req.headers.host}${req.url}`, {
            method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method || '') ? undefined : Buffer.concat(chunks),
          }));
          res.statusCode = r.status;
          r.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(Buffer.from(await r.arrayBuffer()));
        } catch (e) { console.error(e); res.statusCode = 500; res.end('api error'); }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), '')); // .env → process.env for /api in dev
  return {
    plugins: [preact(), apiDev()],
    build: { target: 'es2020', cssCodeSplit: false },
    server: { host: true },
    test: { include: ['src/**/*.test.ts'] },
  } as any;
});
