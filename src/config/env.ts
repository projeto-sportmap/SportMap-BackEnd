// Arquivo: src/config/env.ts
import 'dotenv/config';
import { z } from 'zod';

const origin = z.url().refine(value => {
  const url = new URL(value);
  return ['http:', 'https:'].includes(url.protocol) && url.origin === value;
}, 'Use uma origem HTTP(S), sem caminho nem barra final.');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  FRONTEND_ORIGIN: origin.default('http://localhost:5173'),
  API_ORIGIN: origin.default('http://localhost:3000'),
  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, 'Use uma URL PostgreSQL.').pipe(z.url()),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET precisa ter pelo menos 32 caracteres.'),
  SUPABASE_URL: z.preprocess(
    (value) => value === '' ? undefined : value,
    z.url().optional(),
  ),
  SUPABASE_SERVICE_ROLE_KEY: z.preprocess(
    (value) => value === '' ? undefined : value,
    z.string().min(1).optional(),
  ),
});

const result = schema.safeParse(process.env);
if (!result.success) {
  throw new Error(`Ambiente inválido: ${result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
}
export const env = result.data;

export const allowedOrigins = [
  env.FRONTEND_ORIGIN,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://[::1]:5173',
  'https://front-end.brayanrodrigues713.workers.dev'
];

const privateIpv4 = /^(?:10\.(?:\d{1,3}\.){2}\d{1,3}|192\.168\.(?:\d{1,3}\.)\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.(?:\d{1,3}\.)\d{1,3})$/;

export function isAllowedOrigin(value: string) {
  if (allowedOrigins.includes(value)) return true;
  if (env.NODE_ENV === 'production') return false;

  try {
    const origin = new URL(value);
    return origin.protocol === 'http:'
      && origin.port === '5173'
      && privateIpv4.test(origin.hostname);
  } catch {
    return false;
  }
}
