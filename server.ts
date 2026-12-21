import express from 'express';
import http from 'http';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn, ChildProcess } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '3000', 10);
const FLASK_PORT = parseInt(process.env.FLASK_PORT || '5000', 10);

let pythonProcess: ChildProcess | null = null;
let isShuttingDown = false;

function terminatePythonProcess() {
  if (!pythonProcess) return;
  const pid = pythonProcess.pid;
  if (!pid) return;

  if (process.platform === 'win32') {
    try {
      spawn('taskkill', ['/pid', String(pid), '/f', '/t'], { stdio: 'ignore' });
    } catch {}
  } else {
    try {
      pythonProcess.kill('SIGTERM');
    } catch {}
  }
  pythonProcess = null;
}

function handleShutdown() {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log('\n[Full-Stack Supervisor] Shutting down services cleanly...');
  terminatePythonProcess();
  setTimeout(() => process.exit(0), 300);
}

process.on('SIGINT', handleShutdown);
process.on('SIGTERM', handleShutdown);
process.on('exit', () => {
  terminatePythonProcess();
});

function startPythonBackend() {
  if (isShuttingDown) return;

  const backendScript = path.join(__dirname, 'Customer-Churn-Prediction', 'backend', 'run.py');
  const pythonCmd = process.env.PYTHON_PATH || (process.platform === 'win32' ? 'python' : 'python3');

  console.log(`[Full-Stack Supervisor] Spawning Python Flask service using '${pythonCmd}': ${backendScript}`);

  pythonProcess = spawn(pythonCmd, [backendScript], {
    stdio: 'inherit',
    cwd: path.join(__dirname, 'Customer-Churn-Prediction', 'backend'),
    env: {
      ...process.env,
      FLASK_PORT: String(FLASK_PORT),
      HOST: '127.0.0.1',
    },
  });

  pythonProcess.on('error', (err) => {
    console.error(`[Full-Stack Supervisor] Failed to spawn Python backend: ${err.message}`);
  });

  pythonProcess.on('exit', (code, signal) => {
    if (isShuttingDown) return;
    console.log(`[Full-Stack Supervisor] Python process exited with code ${code}, signal ${signal}.`);
    if (code !== 0 && code !== null) {
      console.log('[Full-Stack Supervisor] Attempting Python restart in 3s...');
      setTimeout(() => {
        if (!isShuttingDown) startPythonBackend();
      }, 3000);
    }
  });
}

// Launch Python backend
startPythonBackend();

async function startServer() {
  const app = express();
  const server = http.createServer(app);

  app.use(express.json());

  // Proxy /api requests to the Python Flask backend
  app.all(['/api', '/api/*'], async (req, res) => {
    try {
      const targetUrl = `http://127.0.0.1:${FLASK_PORT}${req.originalUrl}`;
      const headers: Record<string, string> = {
        'accept': 'application/json',
      };
      if (req.headers['content-type']) {
        headers['content-type'] = req.headers['content-type'] as string;
      }

      const options: RequestInit = {
        method: req.method,
        headers,
      };

      if (req.method !== 'GET' && req.method !== 'HEAD' && req.body && Object.keys(req.body).length > 0) {
        options.body = JSON.stringify(req.body);
        headers['content-type'] = 'application/json';
      }

      const response = await fetch(targetUrl, options);
      const text = await response.text();
      res.status(response.status);
      res.setHeader('content-type', response.headers.get('content-type') || 'application/json');
      res.send(text);
    } catch (err: any) {
      console.error('[API Proxy Error]:', err.message);
      res.status(503).json({
        success: false,
        error: 'Backend API service is starting up. Please retry in a moment.',
        details: err.message,
      });
    }
  });

  // Mount Vite middleware in development
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          server, // Bind HMR to the existing HTTP server to prevent port 24678 conflicts
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  server.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n[Full-Stack Server ERROR] Port ${PORT} is already in use.`);
      console.error(`Another process is already listening on port ${PORT}.`);
      console.error(`Stop the conflicting process or specify PORT in your environment.\n`);
      handleShutdown();
      process.exit(1);
    } else {
      console.error('[Full-Stack Server Error]:', err);
    }
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`\n======================================================`);
    console.log(` Customer Churn Prediction Platform Online`);
    console.log(` Frontend URL: http://localhost:${PORT}`);
    console.log(` Backend API:  http://127.0.0.1:${FLASK_PORT}/api`);
    console.log(` Health Check: http://localhost:${PORT}/api/health`);
    console.log(`======================================================\n`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
