import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './drizzle/migrations',
  schema: './drizzle/schemas',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.POSTGRES_DB_URL!,
  },
});
