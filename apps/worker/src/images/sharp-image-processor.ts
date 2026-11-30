import sharp from 'sharp';
import type { ImageProcessor, PreviewImage } from './image-processor.ts';

export class SharpImageProcessor implements ImageProcessor {
  private static readonly PREVIEW_MAX_SIDE = 2048;
  private static readonly PREVIEW_QUALITY = 80;
  private static readonly PREVIEW_CONTENT_TYPE = 'image/webp';
  private static readonly INPUT_MAX_PIXELS = 100_000_000;

  async toPreview(original: Uint8Array): Promise<PreviewImage> {
    const result = await sharp(original, {
      limitInputPixels: SharpImageProcessor.INPUT_MAX_PIXELS,
    })
      .rotate()
      .resize({
        width: SharpImageProcessor.PREVIEW_MAX_SIDE,
        height: SharpImageProcessor.PREVIEW_MAX_SIDE,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: SharpImageProcessor.PREVIEW_QUALITY })
      .toBuffer({ resolveWithObject: true });

    return {
      data: result.data,
      width: result.info.width,
      height: result.info.height,
      contentType: SharpImageProcessor.PREVIEW_CONTENT_TYPE,
    };
  }
}
