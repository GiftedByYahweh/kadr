import { DomainErrorCode } from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryMediaLikeRepository } from '../repositories/gallery-media-like.repository.ts';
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
        private readonly galleryMediaLikeRepository: GalleryMediaLikeRepository,
    ) {}

    async execute(input: ToggleMediaLikeInput): Promise<ToggleMediaLikeOutput> {
        const gallery = await this.resolveGalleryAccess.execute({
            token: input.token,
        });
    
    const media = await this.galleryMediaRepository.findOneInGallery({
        galleryId: gallery.id,
        id: input.mediaId,
    });

    if(!media) {
        throw new AppError(DomainErrorCode.GALLERY_MEDIA_NOT_FOUND)
    }

    const likeExists = await this.galleryMediaLikeRepository.exists({
        mediaId: media.id,
    })

    if(likeExists){
        await this.galleryMediaLikeRepository.delete({
            mediaId: media.id
        });
    } else {
        await this.galleryMediaLikeRepository.create({
            mediaId: media.id,
        });
    }

    return {
      likedByMe: !likeExists
    };
    }
}