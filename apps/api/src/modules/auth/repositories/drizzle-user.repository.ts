import { eq } from 'drizzle-orm';
import { type DbProvider, firstRowOrThrow, usersTable } from '@kadr/db';
import type { User } from '../entities/user.entity.ts';
import { userMapper } from '../mappers/user.mapper.ts';
import type {
  CreateInput,
  FindByEmailInput,
  FindByIdInput,
  UserRepository,
  UpdatePasswordHashInput,
} from './user.repository.ts';

export class DrizzleUserRepository implements UserRepository {
  constructor(private readonly db: DbProvider) {}

  async findById(input: FindByIdInput): Promise<User | null> {
    const rows = await this.db
      .current()
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, input.id));
    const row = rows[0];
    if (!row) return null;
    return userMapper.toEntity(row);
  }

  async findByEmail(input: FindByEmailInput): Promise<User | null> {
    const rows = await this.db
      .current()
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, input.email));
    const row = rows[0];
    if (!row) return null;
    return userMapper.toEntity(row);
  }

  async create(input: CreateInput): Promise<User> {
    const rows = await this.db
      .current()
      .insert(usersTable)
      .values(input)
      .returning();
    return userMapper.toEntity(firstRowOrThrow(rows));
  }

  async updatePasswordHash(input: UpdatePasswordHashInput): Promise<void> {
    await this.db
      .current()
      .update(usersTable)
      .set({ passwordHash: input.passwordHash })
      .where(eq(usersTable.id, input.id));
  }
}
