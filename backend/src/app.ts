import { existsSync } from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { environment } from './config/env.js';
import { HttpError } from './lib/errors.js';
import { errorHandler } from './middleware/error-handler.js';
import { apiRouter } from './routes/index.js';

export const app = express();

app.disable('x-powered-by');

// Online, the app sits behind the host's front server. This reads each visitor's real address
if (environment.NODE_ENV === 'production') app.set('trust proxy', 1);

// The page may talk to, and show pictures from, Supabase
const supabaseUrl = new URL(environment.SUPABASE_URL).origin;

app.use(
  helmet({
    ...(environment.NODE_ENV === 'production'
      ? {}
      : { strictTransportSecurity: false }),
    contentSecurityPolicy: {
      directives: {
        imgSrc: ["'self'", 'data:', 'blob:', supabaseUrl],
        connectSrc: ["'self'", supabaseUrl],
        ...(environment.NODE_ENV === 'production'
          ? {}
          : { upgradeInsecureRequests: null }),
      },
    },
  }),
);
app.use(
  '/api',
  cors({
    origin(origin, callback) {
      if (!origin || environment.CORS_ORIGINS.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new HttpError(403, 'Request origin is not allowed'));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  }),
);

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'jiji-foods-api' });
});
app.use('/api', apiRouter);
app.use('/api', (_request, _response, next) => {
  next(new HttpError(404, 'API endpoint not found'));
});

// Online, this one server also sends the website (the built frontend)
const website = path.resolve(process.cwd(), '../frontend/dist');
if (existsSync(website)) {
  app.use(express.static(website));
  // Any other page address, such as /login, gets the app
  app.use((request, response, next) => {
    if (request.method !== 'GET') {
      next();
      return;
    }
    response.sendFile(path.join(website, 'index.html'));
  });
}

app.use(errorHandler);