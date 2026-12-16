const { spawn } = require('child_process');

// Render'da `npm run dev` ham backendni ishga tushirsin.
// Lokal kompyuterda esa Vite dev server ishlaydi.
const isRender = Boolean(process.env.RENDER);

const child = isRender
  ? spawn(process.execPath, ['--env-file-if-exists=.env', 'src/server.js'], {
      stdio: 'inherit',
    })
  : spawn('npx', ['vite', '--host', '0.0.0.0'], {
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });

child.on('exit', (code) => process.exit(code ?? 0));
