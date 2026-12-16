const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const path = require('path');
const { connectDatabase } = require('./database/database.js');

const authRouter = require('./routes/authRoute.js');
const profileRouter = require('./routes/profileRoute.js');
const connectionRouter = require('./routes/connection.js');
const userRouter = require('./routes/userRoute.js');
const postRouter = require('./routes/postRoute.js');
const storyRouter = require('./routes/storyRoute.js');

const app = express();
const PORT = process.env.PORT || 7777;

app.set('trust proxy', 1);
app.use(express.json({ limit: '9mb' }));
app.use(cookieParser());

const allowedOrigins = new Set(
  [
    'http://127.0.0.1:5173',
    'http://localhost:5173',
    'http://127.0.0.1:5500',
    'http://localhost:5500',
    // Bir nechta origin vergul bilan berilishi mumkin.
    ...(process.env.FRONTEND_ORIGIN || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  ].filter(Boolean),
);

// Saytning o‘z domeni (productionda bir xil origin) ham ruxsat etiladi.
app.use(
  cors((req, callback) => {
    const origin = req.header('Origin');
    const ownOrigin = `${req.protocol}://${req.get('host')}`;
    if (!origin || origin === ownOrigin || allowedOrigins.has(origin)) {
      return callback(null, { origin: true, credentials: true });
    }
    return callback(new Error('Bu manbaga ruxsat berilmagan.'));
  }),
);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/auth', authRouter);
app.use('/profile', profileRouter);
app.use('/connection', connectionRouter);
app.use('/users', userRouter);
app.use('/posts', postRouter);
app.use('/stories', storyRouter);

// Productionda frontend build (`dist/`) shu serverdan tarqatiladi.
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path === '/health') return next();
    if (/^\/(auth|profile|connection|users|posts|stories)(\/|$)/.test(req.path)) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

setup().catch((error) => {
  console.error('Server ishga tushmadi:', error.message);
  process.exitCode = 1;
});

async function setup() {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`Samworg API http://localhost:${PORT} manzilida ishlayapti.`);
  });
}
