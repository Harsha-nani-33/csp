import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';

function launch(name, command) {
  const child = spawn(command, {
    stdio: 'inherit',
    shell: true
  });
  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  return child;
}

console.log('Starting Backend API (port 5000) and Frontend App (port 5173)...');
const backend = launch('backend', isWin ? 'npm.cmd --prefix backend run dev' : 'npm --prefix backend run dev');
const frontend = launch('frontend', isWin ? 'npm.cmd --prefix frontend run dev' : 'npm --prefix frontend run dev');

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
