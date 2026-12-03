import type { Session } from '../entities/session.entity.ts';

export interface CreateInput {
  userId: string;
  tokenHash: string;
  userAgent: string | null;
  ipAddress: string | null;
  expiresAt: Date;
}

export interface UpdateExpiresAtInput {
  id: string;
  expiresAt: Date;
}

export interface FindByTokenHashInput {
  tokenHash: string;
}

export interface DeleteByIdInput {
  id: string;
}

export interface DeleteByUserIdInput {
  userId: string;
}

export interface SessionRepository {
  findByTokenHash(input: FindByTokenHashInput): Promise<Session | null>;
  create(input: CreateInput): Promise<Session>;
  updateExpiresAt(input: UpdateExpiresAtInput): Promise<void>;
  deleteById(input: DeleteByIdInput): Promise<void>;
  deleteByUserId(input: DeleteByUserIdInput): Promise<void>;
}
