import type { ClientGalleryDto } from '@kadr/shared';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryMediaLikeRepository } from '../repositories/gallery-media-like.repository.ts';
import type { GalleryCommentRepository } from '../repositories/gallery-comment.repository.ts';
import type { ResolveGalleryAccessUseCase } from './resolve-gallery-access.use-case.ts';

export interface GetClientGalleryInput {
    token: string;
}

export class GetClientGalleryUseCase implements UseCase<
GetClientGalleryInput,
ClientGalleryDto
> {
    constructor(
        private readonly galleryMediaRepository: GalleryMediaRepository,
        private readonly galleryMediaLikeRepository: GalleryMediaLikeRepository,
        private readonly galleryCommentRepository: GalleryCommentRepository,
        private readonly resolveGalleryAccess: ResolveGalleryAccessUseCase,
    ) {}
    async execute(input: GetClientGalleryInput): Promise<ClientGalleryDto> {
        const gallery = await this.resolveGalleryAccess.execute({
            token: input.token,
        });

        const mediaList = await this.galleryMediaRepository.findManyByGalleryId({
            galleryId: gallery.id,
        });

        if(mediaList.length === 0 ) {
            return { 
                title: gallery.title,
                subtitle: '',
                coverUrl: '',
                includedCount: gallery.includedCount,
                extraPrice: gallery.extraPrice,
                selectionSubmittedAt: gallery.selectionSubmittedAt ? gallery.selectionSubmittedAt.toISOString() : null,
                media: [] 
            }
        }

        const mediaIds = mediaList.map((m) => m.id);
        
        const [ likedMediaIds, comments] = await Promise.all([
          this.galleryMediaLikeRepository.findLikedMediaIds({ mediaIds }),
          this.galleryCommentRepository.findByMediaIds({ mediaIds }),
    ]);
        return {
            title: gallery.title,
            subtitle: '', 
            coverUrl: '',
            includedCount: gallery.includedCount,
            extraPrice: gallery.extraPrice,
            selectionSubmittedAt: gallery.selectionSubmittedAt ? gallery.selectionSubmittedAt.toISOString(): null,
            media: mediaList.map((media)=>{
              const isLiked = likedMediaIds.includes(media.id);
        
             const mediaComments = comments
              .filter((c) => c.mediaId === media.id)
              .map((c) => ({
                 id: c.id,
                 text: c.text,
                 createdAt: c.createdAt.toISOString(),
                 }));
          return {
          id: media.id,
          originalName: media.media.originalName, 
          previewUrl: media.media.storageKey, 
          width: media.media.width ?? 0, 
          height: media.media.height ?? 0, 
          likedAt: isLiked ? new Date().toISOString() : null, 
          comments: mediaComments,
        };
            })
        }
    }
}