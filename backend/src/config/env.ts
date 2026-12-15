import 'dotenv/config';
import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().url(),
  SUPABASE_URL: z.string().url(),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  JWT_ACCESS_SECRET: z
    .string()
    .min(32)
    .refine((value) => !value.startsWith('replace-'), 'Set a real JWT access secret'),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().min(60).default(900),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(30),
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
  jwtAccessSecret: new TextEncoder().encode(parsedEnvironment.JWT_ACCESS_SECRET),
  jwtIssuer: 'jiji-foods-api',
  jwtAudience: 'jiji-foods-client',
};