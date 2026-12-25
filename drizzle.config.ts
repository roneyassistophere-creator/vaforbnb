import { defineConfig } from "drizzle-kit";

// Load .env when running drizzle-kit on your machine (containers pass env directly).
try {
  process.loadEnvFile();
} catch {
  // No .env file: rely on the environment.
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  // Migrations need a direct (unpooled) connection, so prefer Netlify DB's unpooled URL.
  dbCredentials: {
    url:
      process.env.DATABASE_URL ||
      process.env.NETLIFY_DATABASE_URL_UNPOOLED ||
      process.env.NETLIFY_DATABASE_URL ||
      "",
  },
  strict: true,
});
