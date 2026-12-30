import css from './RichText.module.css';

/** Текст статті. HTML уже очистив сервер, іншого сюди не передаємо. */
export default function RichText({ html }: { html: string }) {
  return (
    <div className={css.text} dangerouslySetInnerHTML={{ __html: html }} />
  );
}
