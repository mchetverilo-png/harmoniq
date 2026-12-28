const MAX_SIZE = 1024 * 1024;
const types = ['image/jpeg', 'image/png', 'image/webp'];

export const photoTypes = types.join();

/** Що не так із файлом, або undefined, якщо все гаразд. */
export function photoProblem(file: File) {
  if (!types.includes(file.type)) return 'Use a JPEG, PNG or WebP photo';
  if (file.size > MAX_SIZE) return 'The photo must be at most 1 MB';
  return undefined;
}
