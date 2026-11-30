import { eq } from 'drizzle-orm';
import { type DbProvider, firstRowOrThrow, sessionsTable } from '@kadr/db';
import type { Session } from '../entities/session.entity.ts';
import { sessionMapper } from '../mappers/session.mapper.ts';
import type {
  CreateInput,
  DeleteByIdInput,
  DeleteByUserIdInput,
  FindByTokenHashInput,
  SessionRepository,
  UpdateExpiresAtInput,
} from './session.repository.ts';

export class DrizzleSessionRepository implements SessionRepository {
  constructor(private readonly db: DbProvider) {}

  async findByTokenHash(input: FindByTokenHashInput): Promise<Session | null> {
    const rows = await this.db
      .current()
      .select()
      .from(sessionsTable)
      .where(eq(sessionsTable.tokenHash, input.tokenHash));
    const row = rows[0];
    if (!row) return null;
    return sessionMapper.toEntity(row);
  }

  async create(input: CreateInput): Promise<Session> {
    const rows = await this.db
      .current()
      .insert(sessionsTable)
      .values(input)
      .returning();
    return sessionMapper.toEntity(firstRowOrThrow(rows));
  }

  async updateExpiresAt(input: UpdateExpiresAtInput): Promise<void> {
    await this.db
      .current()
      .update(sessionsTable)
      .set({ expiresAt: input.expiresAt })
      .where(eq(sessionsTable.id, input.id));
  }

  async deleteById(input: DeleteByIdInput): Promise<void> {
    await this.db
      .current()
      .delete(sessionsTable)
      .where(eq(sessionsTable.id, input.id));
  }

  async deleteByUserId(input: DeleteByUserIdInput): Promise<void> {
    await this.db
      .current()
      .delete(sessionsTable)
      .where(eq(sessionsTable.userId, input.userId));
  }
}
