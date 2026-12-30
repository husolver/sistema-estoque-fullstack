import { defineConfig, env } from 'prisma/config';

//O CLI do Prisma 7 não lê o .env sozinho
process.loadEnvFile();

export default defineConfig({
    schema: 'prisma/schema.prisma',
    migrations: { path: 'prisma/migrations' },
    datasource: { url: env('DATABASE_URL')},
});