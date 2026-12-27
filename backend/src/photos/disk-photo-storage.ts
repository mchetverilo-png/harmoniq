import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { PhotoStorage } from './photo-storage.js';
import type { PhotoFolder } from './photo-storage.js';
import type { Photo } from './photo.js';

/** Папка на диску, щоб локально працювати без токена Vercel. */
export class DiskPhotoStorage extends PhotoStorage {
  static readonly directory = resolve('uploads');
  static readonly url = '/api/uploads';

  async save(photo: Photo, folder: PhotoFolder) {
    const name = `${randomUUID()}.${photo.extension}`;
    await mkdir(join(DiskPhotoStorage.directory, folder), { recursive: true });
    await writeFile(join(DiskPhotoStorage.directory, folder, name), photo.data);
    return `${DiskPhotoStorage.url}/${folder}/${name}`;
  }

  async remove(url: string) {
    if (!url.startsWith(`${DiskPhotoStorage.url}/`)) return;
    const path = url.slice(DiskPhotoStorage.url.length);
    await rm(join(DiskPhotoStorage.directory, path), { force: true });
  }
}
