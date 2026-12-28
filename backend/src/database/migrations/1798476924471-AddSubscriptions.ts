import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSubscriptions1798476924471 implements MigrationInterface {
  name = 'AddSubscriptions1798476924471';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "subscriptions" ("subscriber_id" uuid NOT NULL, "author_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "CHK_506eb69b72b170042b785c0347" CHECK ("subscriber_id" <> "author_id"), CONSTRAINT "PK_273cd53ed081057691f58b588ee" PRIMARY KEY ("subscriber_id", "author_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7e57cf89c3f4fc378eca758a73" ON "subscriptions"  ("author_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_f56b7683178d56b3907fea72489" FOREIGN KEY ("subscriber_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_7e57cf89c3f4fc378eca758a73d" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_7e57cf89c3f4fc378eca758a73d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_f56b7683178d56b3907fea72489"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7e57cf89c3f4fc378eca758a73"`,
    );
    await queryRunner.query(`DROP TABLE "subscriptions"`);
  }
}
