import { z } from 'zod';

export const mediaPreviewJobPayloadSchema = z.object({
  mediaId: z.uuid(),
  previewKey: z.string().min(1),
});

export type MediaPreviewJobPayload = z.infer<
  typeof mediaPreviewJobPayloadSchema
>;
