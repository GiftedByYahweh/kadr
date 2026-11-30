import { Pool } from 'pg';
import type { Logger } from '@kadr/shared';

export class DbProvider {
  private pool: Pool;

  constructor(url: string, logger: Logger) {
    this.pool = new Pool({ connectionString: url });
    this.pool.on('error', (err) => {
      logger.error('DB', 'Postgres pool error', err);
    });
  }

  async ping(): Promise<void> {
    await this.pool.query('select 1');
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
