import { loadWorkerConfig } from './config.ts';
import { appContainer } from './app.container.ts';
import { ConsoleLogger } from '@kadr/shared';
import { buildWorker, type Worker } from './worker.ts';

const SHUTDOWN_SIGNALS = ['SIGINT', 'SIGTERM'] as const;

const config = loadWorkerConfig();
const logger = new ConsoleLogger();

function registerShutdownHandlers(worker: Worker): void {
  for (const signal of SHUTDOWN_SIGNALS) {
    process.on(signal, () => {
      void (async () => {
        logger.info('Worker', `Received ${signal}, shutting down gracefully`);
        try {
          await worker.close();
          logger.info('Worker', 'Worker stopped gracefully');
          process.exit(0);
        } catch (err: unknown) {
          logger.error('Worker', 'Error during graceful shutdown', err);
          process.exit(1);
        }
      })();
    });
  }
}

async function bootstrap(): Promise<void> {
  const container = appContainer(config, logger);
  const worker = await buildWorker({ container });
  registerShutdownHandlers(worker);

  logger.info('Worker', 'Worker running');
}

bootstrap().catch((err: unknown) => {
  logger.error('Worker', 'Failed to start worker', err);
  process.exit(1);
});
