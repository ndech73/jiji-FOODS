import 'dotenv/config';
import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().url(),
  SUPABASE_URL: z.string().url(),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  CORS_ORIGINS: z
    .string()
    .default(
      'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174',
    ),
});

const parsedEnvironment = environmentSchema.parse(process.env);

export const environment = {
  ...parsedEnvironment,
  CORS_ORIGINS: parsedEnvironment.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};