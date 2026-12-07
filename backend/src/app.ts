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
app.use(
  helmet(
    environment.NODE_ENV === 'production'
      ? {}
      : {
          strictTransportSecurity: false,
          contentSecurityPolicy: {
            directives: {
              upgradeInsecureRequests: null,
            },
          },
        },
  ),
);
app.use(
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
app.use(errorHandler);
