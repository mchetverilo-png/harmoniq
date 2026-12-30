import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Старі тексти були без форматування: екрануємо і ділимо на абзаци. */
export class ArticleTextToHtml1798477316351 implements MigrationInterface {
  name = 'ArticleTextToHtml1798477316351';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "articles" SET "text" = '<p>' || replace(
        regexp_replace(
          replace(replace(replace("text", '&', '&amp;'), '<', '&lt;'), '>', '&gt;'),
          '\\n{2,}', '</p><p>', 'g'
        ),
        E'\\n', '<br />'
      ) || '</p>'`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // форматування зникне, а сам текст лишиться
    await queryRunner.query(`
      UPDATE "articles" SET "text" = trim(E'\\n' from replace(replace(replace(
        regexp_replace(
          regexp_replace(
            replace("text", '<br />', E'\\n'), '</(p|h2|h3|li)>', E'\\n\\n', 'g'
          ),
          '<[^>]*>', '', 'g'
        ),
        '&lt;', '<'), '&gt;', '>'), '&amp;', '&'))`);
  }
}
