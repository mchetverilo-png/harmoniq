import { PhotoStorage } from '../../src/photos/photo-storage.js';
import type { PhotoFolder } from '../../src/photos/photo-storage.js';
import type { Photo } from '../../src/photos/photo.js';

/** Сховище для тестів: нічого нікуди не відправляє. */
export class MemoryPhotoStorage extends PhotoStorage {
  readonly photos = new Map<string, Photo>();

  save(photo: Photo, folder: PhotoFolder) {
    const url = `https://photos.test/${folder}/${this.photos.size + 1}.${photo.extension}`;
    this.photos.set(url, photo);
    return Promise.resolve(url);
  }

  remove(url: string) {
    this.photos.delete(url);
    return Promise.resolve();
  }
}

const pad = (start: string) =>
  Buffer.concat([Buffer.from(start, 'latin1'), Buffer.alloc(64)]);

export const samplePhotos = {
  jpg: pad('\xff\xd8\xff\xe0'),
  png: pad('\x89PNG\r\n\x1a\n'),
  webp: pad('RIFF\0\0\0\0WEBP'),
};
