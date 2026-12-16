const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { connectDatabase } = require('./database/database.js');

const authRouter = require('./routes/authRoute.js');
const profileRouter = require('./routes/profileRoute.js');
const connectionRouter = require('./routes/connection.js');
const userRouter = require('./routes/userRoute.js');
const postRouter = require('./routes/postRoute.js');
const storyRouter = require('./routes/storyRoute.js');

const app = express();

app.use(express.json({ limit: '9mb' }));
app.use(cookieParser());

const allowedOrigins = new Set(
  [
    'http://127.0.0.1:5173',
    'http://localhost:5173',
    'http://127.0.0.1:5500',
    'http://localhost:5500',
    process.env.FRONTEND_ORIGIN,
  ].filter(Boolean),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(new Error('Bu manbaga ruxsat berilmagan.'));
    },
    credentials: true,
  }),
);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/auth', authRouter);
app.use('/profile', profileRouter);
app.use('/connection', connectionRouter);
app.use('/users', userRouter);
app.use('/posts', postRouter);
app.use('/stories', storyRouter);

setup().catch((error) => {
  console.error('Server ishga tushmadi:', error.message);
  process.exitCode = 1;
});

async function setup() {
  await connectDatabase();
  app.listen(7777, () => {
    console.log('Samchat API http://localhost:7777 manzilida ishlayapti.');
  });
}
