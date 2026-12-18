import type { Currency } from '@kadr/shared';
import type {
  Gallery,
  GalleryCounts,
  GalleryWithStats,
} from '../entities/gallery.entity.ts';

export interface CreateInput {
  userId: string;
  title: string;
  shareToken: string;
  expiresAt: Date | null;
  includedCount: number;
  extraPrice: number;
  currency: Currency;
}

export interface FindOwnedWithStatsInput {
  id: string;
  userId: string;
}

export interface UpdateInput {
  id: string;
  title?: string | undefined;
  expiresAt?: Date | null | undefined;
  includedCount?: number | undefined;
  extraPrice?: number | undefined;
  currency?: Currency | undefined;
  trashedAt?: Date | null | undefined;
}

export interface UpdateShareTokenInput {
  id: string;
  shareToken: string;
}

export interface ListWithStatsInput {
  userId: string;
  trashed: boolean;
  search: string | undefined;
  limit: number;
  offset: number;
}

export interface CountActiveAndTrashedInput {
  userId: string;
}

export interface FindMediaIdsInput {
  id: string;
}

export interface DeleteInput {
  id: string;
}

export interface FindByShareTokenInput {
  shareToken: string;
}

export interface GalleryRepository {
  countActiveAndTrashed(
    input: CountActiveAndTrashedInput,
  ): Promise<GalleryCounts>;
  listWithStats(input: ListWithStatsInput): Promise<GalleryWithStats[]>;
  findOwnedWithStats(
    input: FindOwnedWithStatsInput,
  ): Promise<GalleryWithStats | null>;
  findByShareToken(input: FindByShareTokenInput): Promise<Gallery | null>;
  create(input: CreateInput): Promise<Gallery>;
  update(input: UpdateInput): Promise<void>;
  updateShareToken(input: UpdateShareTokenInput): Promise<void>;
  findMediaIds(input: FindMediaIdsInput): Promise<string[]>;
  delete(input: DeleteInput): Promise<void>;
}
