import { config } from 'dotenv'
import { defineConfig } from 'drizzle-kit'

config({ path: ".env.local" })

export default defineConfig({
  out: './src/db/cta',
  schema: './src/db/cta/schema.ts',
  schemaFilter: ['cta'],
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
