/** Текст без тегів: саме за ним рахується ліміт, так само робить сервер. */
export function plainText(html: string) {
  const withLines = html.replace(/<br\s*\/?>|<\/(p|h2|h3|li)>/g, '\n');
  const { body } = new DOMParser().parseFromString(withLines, 'text/html');
  return body.textContent.replace(/\s*\n\s*/g, '\n').trim();
}
