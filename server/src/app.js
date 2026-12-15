import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import healthRouter from './routes/health.js';
import authRouter from './routes/auth.js';
import partidoRouter from './routes/partido.js';
import polideportivoRouter from './routes/polideportivo.js';
import {
  asegurarSid,
  doubleCsrfProtection,
  generateCsrfToken,
} from './middlewares/csrf.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, DELETE, OPTIONS',
  );
  res.header(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, Cookie, X-CSRF-Token',
  );

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  return next();
});

app.use(asegurarSid);
app.get('/api/csrf-token', (req, res) => {
  res.json({ token: generateCsrfToken(req, res) });
});
app.use(doubleCsrfProtection);

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api', partidoRouter);
app.use('/api/polideportivos', polideportivoRouter);
app.use(notFound);
app.use(errorHandler);

export default app;
