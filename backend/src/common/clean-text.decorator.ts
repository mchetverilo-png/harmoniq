import { Transform } from 'class-transformer';

/**
 * Прибирає пробіли по краях. Форма з файлом передає новий рядок як \r\n,
 * це зіпсувало б підрахунок символів, а \0 Postgres не приймає зовсім.
 */
export const CleanText = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string'
      ? value.replaceAll('\0', '').replaceAll('\r\n', '\n').trim()
      : value,
  );
