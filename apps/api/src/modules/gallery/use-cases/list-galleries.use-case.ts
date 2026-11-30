import type { AdminGalleryListPageDto, ListGalleriesQuery } from '@kadr/shared';
import type { FileStorage } from '@kadr/storage';
import { pagination } from '@common/utils/pagination.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import { mediaPreviewUrlsBuilder } from '@common/media/media-preview-urls.builder.ts';
import { galleryMapper } from '../mappers/gallery.mapper.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface ListGalleriesInput extends ListGalleriesQuery {
  userId: string;
}

export class ListGalleriesUseCase implements UseCase<
  ListGalleriesInput,
  AdminGalleryListPageDto
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly fileStorage: FileStorage,
  ) {}

  async execute(input: ListGalleriesInput): Promise<AdminGalleryListPageDto> {
    const window = pagination.window(input.page, input.pageSize);
    const galleries = await this.galleryRepository.listWithStats({
      userId: input.userId,
      trashed: input.trashed,
      search: input.search,
      limit: window.limit,
      offset: window.offset,
    });

    const page = pagination.slice(galleries, input.pageSize);
    const items = await Promise.all(
      page.items.map(async (gallery) => {
        const coverUrl = await mediaPreviewUrlsBuilder.sign(
          this.fileStorage,
          gallery.cover,
        );
        return galleryMapper.toAdminListItemDto(gallery, coverUrl);
      }),
    );
    return { items, hasNextPage: page.hasNextPage };
  }
}
