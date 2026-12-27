import { randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { del, put } from '@vercel/blob';
import { PhotoStorage } from './photo-storage.js';
import type { PhotoFolder } from './photo-storage.js';
import type { Photo } from './photo.js';

/** Vercel Blob, для розгорнутого сайту. */
export class BlobPhotoStorage extends PhotoStorage {
  private readonly logger = new Logger(BlobPhotoStorage.name);

  constructor(private readonly token: string) {
    super();
  }

  async save(photo: Photo, folder: PhotoFolder) {
    const { url } = await put(
      `${folder}/${randomUUID()}.${photo.extension}`,
      photo.data,
      {
        access: 'public',
        contentType: photo.contentType,
        token: this.token,
      },
    );
    return url;
  }

  async remove(url: string) {
    // у тестових даних фото з інших сайтів
    if (!new URL(url).hostname.endsWith('.blob.vercel-storage.com')) return;
    try {
      await del(url, { token: this.token });
    } catch (error) {
      // зайвий файл у сховищі - не причина показувати людині помилку
      this.logger.error(`Could not delete ${url}`, error);
    }
  }
}
