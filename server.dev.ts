import { spawn } from 'node:child_process';

function run(cmd: string, args: string[], name: string) {
  console.log(`[${name}] Starting: ${cmd} ${args.join(' ')}`);
  const p = spawn(cmd, args, { stdio: 'inherit', shell: false });
  
  p.on('exit', (code) => {
    console.log(`[${name}] exited with code ${code}`);
    if (code !== 0) {
      console.log(`[${name}] Process crashed, exiting...`);
      process.exit(code ?? 1);
    }
  });
  
  p.on('error', (err) => {
    console.error(`[${name}] Process error:`, err);
    process.exit(1);
  });
  
  return p;
}

console.log('🚀 Starting development servers...');

// Start Next.js development server
const next = run('bun', ['run', 'dev'], 'Next.js');

// Wait a bit for Next.js to start, then start WebSocket server
setTimeout(() => {
  const ws = run('bun', ['run', 'server.ws.ts'], 'WebSocket');
  
  // Store ws reference for cleanup
  (global as any).wsProcess = ws;
}, 2000);

function cleanup() {
  console.log('\n🛑 Shutting down servers...');
  next?.kill('SIGTERM');
  const ws = (global as any).wsProcess;
  if (ws) ws.kill('SIGTERM');
  
  setTimeout(() => {
    process.exit(0);
  }, 1000);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', cleanup);

console.log('✅ Development environment ready!');
