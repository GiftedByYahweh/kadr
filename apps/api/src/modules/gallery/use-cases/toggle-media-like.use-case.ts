import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { ResolveGalleryAccessUseCase } from './resolve-gallery-access.use-case.ts';

export interface ToggleMediaLikeInput {
  token: string;
  mediaId: string;
}

export interface ToggleMediaLikeOutput {
  likedByMe: boolean;
}

export class ToggleMediaUseCase implements UseCase<
  ToggleMediaLikeInput,
  ToggleMediaLikeOutput
> {
    constructor(
        private readonly resolveGalleryAccess: ResolveGalleryAccessUseCase,
        private readonly galleryMediaRepository: GalleryMediaRepository,
    ) {}

    async execute(input: ToggleMediaLikeInput): Promise<ToggleMediaLikeOutput> {
        const gallery = await this.resolveGalleryAccess.execute({
            token: input.token,
        });
    
    const result = await this.galleryMediaRepository.toggleLike({
      galleryId: gallery.id,
      id: input.mediaId,
    });
    return {
      likedByMe: result.liked
    };
    }
}