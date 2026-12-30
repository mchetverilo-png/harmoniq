import sanitizeHtml from 'sanitize-html';

const options: sanitizeHtml.IOptions = {
  allowedTags: ['p', 'br', 'h2', 'h3', 'strong', 'em', 'ul', 'ol', 'li', 'a'],
  allowedAttributes: { a: ['href', 'target', 'rel'] },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowProtocolRelative: false,
  transformTags: {
    b: 'strong',
    i: 'em',
    h1: 'h2',
    a: (tagName, { href }) => ({
      tagName,
      attribs: { href, target: '_blank', rel: 'noopener noreferrer nofollow' },
    }),
  },
};

const entities: Record<string, string> = {
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&amp;': '&',
};

const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/**
 * Готує текст статті до збереження: лишає тільки дозволене форматування.
 * Звичайний текст без тегів перетворює на абзаци.
 */
export function toArticleHtml(input: string) {
  const text = input.replaceAll('\0', '').replaceAll('\r\n', '\n').trim();
  if (/<\/?[a-z][^>]*>/i.test(text)) return sanitizeHtml(text, options).trim();
  if (!text) return '';

  const paragraphs = escapeHtml(text).split(/\n{2,}/);
  return paragraphs
    .map((paragraph) => `<p>${paragraph.replaceAll('\n', '<br />')}</p>`)
    .join('');
}

/** Те, що побачить читач, без тегів. Очікує вже очищений HTML. */
export const toPlainText = (html: string) =>
  html
    .replace(/<br \/>|<\/(p|h2|h3|li)>/g, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(lt|gt|quot|amp);/g, (entity) => entities[entity])
    .replace(/\s*\n\s*/g, '\n')
    .trim();
