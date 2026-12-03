import { requireEnv } from '@kadr/shared';

export const loadWorkerConfig = () => {
  const env = process.env;

  return {
    db: {
      url: requireEnv(env, 'DATABASE_URL'),
    },
    storage: {
      endpoint: requireEnv(env, 'STORAGE_ENDPOINT'),
      region: requireEnv(env, 'STORAGE_REGION'),
      bucket: requireEnv(env, 'STORAGE_BUCKET'),
      accessKeyId: requireEnv(env, 'STORAGE_ACCESS_KEY_ID'),
      secretAccessKey: requireEnv(env, 'STORAGE_SECRET_ACCESS_KEY'),
      forcePathStyle: env['STORAGE_FORCE_PATH_STYLE'] === 'true',
    },
  };
};

export type WorkerConfig = ReturnType<typeof loadWorkerConfig>;
