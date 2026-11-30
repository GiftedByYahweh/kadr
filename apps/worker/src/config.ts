import { requireEnv } from '@kadr/shared';

export const loadWorkerConfig = () => {
  const env = process.env;

  return {
    db: {
      url: requireEnv(env, 'DATABASE_URL'),
    },
  };
};

export type WorkerConfig = ReturnType<typeof loadWorkerConfig>;
