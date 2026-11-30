import type { AppContainer } from './app.container.ts';

interface BuildWorkerOptions {
  container: AppContainer;
}

export interface Worker {
  close: () => Promise<void>;
}

export const buildWorker = async (
  options: BuildWorkerOptions,
): Promise<Worker> => {
  const { container } = options;
  await container.dbProvider.ping();

  return {
    close: () => container.dbProvider.close(),
  };
};
