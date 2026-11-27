import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

function apiDevServerPlugin(): Plugin {
  return {
    name: 'api-dev-server',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url === '/api/analyze' || req.url?.startsWith('/api/analyze?')) {
          let bodyStr = '';
          req.on('data', (chunk) => {
            bodyStr += chunk;
          });
          req.on('end', async () => {
            try {
              let parsedBody: any = {};
              if (bodyStr) {
                try {
                  parsedBody = JSON.parse(bodyStr);
                } catch {
                  parsedBody = bodyStr;
                }
              }
              const mockReq = {
                method: req.method,
                headers: req.headers,
                body: parsedBody,
                socket: req.socket,
              };
              const mockRes = {
                statusCode: 200,
                headers: {} as Record<string, string>,
                setHeader(k: string, v: string) {
                  this.headers[k] = v;
                  res.setHeader(k, v);
                },
                status(code: number) {
                  this.statusCode = code;
                  res.statusCode = code;
                  return this;
                },
                json(data: any) {
                  this.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify(data));
                  return this;
                },
                end(data?: any) {
                  res.end(data);
                  return this;
                },
              };

              const { default: handler } = await import('./api/analyze');
              await handler(mockReq, mockRes);
            } catch (err: any) {
              console.error('[API Middleware Error]', err);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, error: err.message || 'Server error' }));
            }
          });
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), apiDevServerPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
