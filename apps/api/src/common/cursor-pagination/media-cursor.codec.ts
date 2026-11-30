import { z } from 'zod';
import { HttpStatusCode } from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { PositionCursor } from '@kadr/db';

const mediaCursorSchema = z.object({
  position: z.int(),
  id: z.uuid(),
});

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

export const mediaCursorCodec = {
  encode(cursor: PositionCursor): string {
    const payload = { position: cursor.position, id: cursor.id };
    return Buffer.from(JSON.stringify(payload)).toString('base64url');
  },

  decode(raw: string | undefined): PositionCursor | null {
    if (raw === undefined) return null;
    const cursor = mediaCursorSchema.safeParse(parseJson(raw));
    if (!cursor.success) {
      throw new AppError(HttpStatusCode.BAD_REQUEST, 'cursor is invalid');
    }
    return cursor.data;
  },
};
