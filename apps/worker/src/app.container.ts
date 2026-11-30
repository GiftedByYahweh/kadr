import type { Logger } from '@kadr/shared';
import { DbProvider } from '@db/db.provider.ts';
import type { WorkerConfig } from './config.ts';

export const appContainer = (config: WorkerConfig, logger: Logger) => {
  const dbProvider = new DbProvider(config.db.url, logger);

  return {
    dbProvider,
  };
};

export type AppContainer = ReturnType<typeof appContainer>;
