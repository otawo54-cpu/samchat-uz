const { spawn } = require('child_process');
const { shouldStartBackend } = require('./runtimeMode.js');

// Server muhitida (Render, PORT yoki production) backendni ishga tushir.
// Lokal kompyuterda esa Vite dev server ishlaydi.
const useBackend = shouldStartBackend(process.env);

const child = useBackend
  ? spawn(process.execPath, ['--env-file-if-exists=.env', 'src/server.js'], {
      stdio: 'inherit',
    })
  : spawn('npx', ['vite', '--host', '0.0.0.0'], {
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });

child.on('exit', (code) => process.exit(code ?? 0));
