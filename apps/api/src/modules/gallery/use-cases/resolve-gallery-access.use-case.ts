import { DomainErrorCode } from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { Gallery } from '../entities/gallery.entity.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';


export interface ResolveGalleryAccessInput {
    token: string;
    mediaId?: string;
}


export class ResolveGalleryAccessUseCase implements UseCase<
 ResolveGalleryAccessInput,
 Gallery
> {
    constructor(
        private readonly galleryRepository: GalleryRepository,
    ) {}

    async execute(input: ResolveGalleryAccessInput): Promise<Gallery> {
        const gallery = await this.galleryRepository.findByShareToken({
            token: input.token,
        });
        if(!gallery) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);
            return gallery;

    }

}