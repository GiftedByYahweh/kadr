import type { User } from '../entities/user.entity.ts';

export interface CreateInput {
  username: string;
  email: string;
  passwordHash: string;
}

export interface UpdatePasswordHashInput {
  id: string;
  passwordHash: string;
}

export interface FindByIdInput {
  id: string;
}

export interface FindByEmailInput {
  email: string;
}

export interface UserRepository {
  findById(input: FindByIdInput): Promise<User | null>;
  findByEmail(input: FindByEmailInput): Promise<User | null>;
  create(input: CreateInput): Promise<User>;
  updatePasswordHash(input: UpdatePasswordHashInput): Promise<void>;
}
