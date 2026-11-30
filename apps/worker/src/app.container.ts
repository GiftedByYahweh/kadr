import { AsyncTxContext, DbProvider } from '@kadr/db';
import type { Logger } from '@kadr/shared';
import type { WorkerConfig } from './config.ts';

export const appContainer = (config: WorkerConfig, logger: Logger) => {
  const txContext = new AsyncTxContext();
  const dbProvider = new DbProvider(config.db.url, txContext, logger);

  return {
    dbProvider,
  };
};

export type AppContainer = ReturnType<typeof appContainer>;
