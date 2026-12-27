export interface Photo {
  data: Buffer;
  extension: 'jpg' | 'png' | 'webp';
  contentType: string;
}

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Розпізнає фото за першими байтами: розширенню і заголовкам вірити не можна. */
export function readPhoto(data: Buffer): Photo | null {
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return { data, extension: 'jpg', contentType: 'image/jpeg' };
  }
  if (data.subarray(0, 8).equals(PNG)) {
    return { data, extension: 'png', contentType: 'image/png' };
  }
  if (
    data.toString('latin1', 0, 4) === 'RIFF' &&
    data.toString('latin1', 8, 12) === 'WEBP'
  ) {
    return { data, extension: 'webp', contentType: 'image/webp' };
  }
  return null;
}
