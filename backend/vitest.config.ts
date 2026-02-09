import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules', 'dist', 'prisma'],
    },
    setupFiles: ['./src/test/setup.ts'],
    testTimeout: 30000,
    fileParallelism: false,
    sequence: {
      shuffle: false,
    },
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },
    env: {
      DATABASE_URL: 'postgresql://asma@localhost:5432/school_app_test?schema=public',
      JWT_SECRET: 'test-secret-key',
      NODE_ENV: 'test',
    },
  },
});
