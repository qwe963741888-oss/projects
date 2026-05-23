const fs = require('fs');
const net = require('net');
const { spawn } = require('child_process');

const PORT = Number(process.env.PORT || 5001);
const DEPLOY_RUN_PORT = Number(process.env.DEPLOY_RUN_PORT || PORT);
const COZE_WORKSPACE_PATH = process.env.COZE_WORKSPACE_PATH || process.cwd();

process.chdir(COZE_WORKSPACE_PATH);

function isPortOpen(port) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1000);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => resolve(false));
    socket.connect(port, '127.0.0.1');
  });
}

async function main() {
  console.log(`Clearing port ${DEPLOY_RUN_PORT} before start.`);
  if (await isPortOpen(DEPLOY_RUN_PORT)) {
    console.log(`Port ${DEPLOY_RUN_PORT} is already in use. Please close the process using it and try again.`);
    process.exit(1);
  }
  console.log(`Starting HTTP service on port ${DEPLOY_RUN_PORT} for dev...`);

  const command = process.platform === 'win32' ? 'cmd.exe' : 'pnpm';
  const args =
    process.platform === 'win32'
      ? ['/c', 'node_modules\\.bin\\tsx.cmd', 'watch', 'src/server.ts']
      : ['tsx', 'watch', 'src/server.ts'];

  const child = spawn(command, args, {
    stdio: 'inherit',
    env: {
      ...process.env,
      PORT: String(DEPLOY_RUN_PORT),
    },
  });

  child.on('exit', (code) => process.exit(code ?? 0));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
