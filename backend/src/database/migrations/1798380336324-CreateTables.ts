import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTables1798380336324 implements MigrationInterface {
  name = 'CreateTables1798380336324';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying(32) NOT NULL, "email" character varying(64) NOT NULL, "password_hash" character varying(72) NOT NULL, "avatar_url" text, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "articles" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "title" character varying(48) NOT NULL, "text" text NOT NULL, "photo_url" text NOT NULL, "published_on" date NOT NULL, "author_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_0a6e2c450d83e0b6052c2793334" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9a4e8dd6b7dcf27a3b44cd3aa8" ON "articles"  ("published_on") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6515da4dff8db423ce4eb84149" ON "articles"  ("author_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "saved_articles" ("user_id" uuid NOT NULL, "article_id" uuid NOT NULL, "saved_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_7b6191291f6c5de1dc671b3545d" PRIMARY KEY ("user_id", "article_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e22a09c311adaa46656394c1bd" ON "saved_articles"  ("article_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "sessions" ("token_hash" character(64) NOT NULL, "user_id" uuid NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_abaa9e068cdd390bc5210f79884" PRIMARY KEY ("token_hash"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_085d540d9f418cfbdc7bd55bb1" ON "sessions"  ("user_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "articles" ADD CONSTRAINT "FK_6515da4dff8db423ce4eb841490" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "saved_articles" ADD CONSTRAINT "FK_b9b90a61477d260e4d5db513d00" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "saved_articles" ADD CONSTRAINT "FK_e22a09c311adaa46656394c1bda" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sessions" ADD CONSTRAINT "FK_085d540d9f418cfbdc7bd55bb19" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "sessions" DROP CONSTRAINT "FK_085d540d9f418cfbdc7bd55bb19"`,
    );
    await queryRunner.query(
      `ALTER TABLE "saved_articles" DROP CONSTRAINT "FK_e22a09c311adaa46656394c1bda"`,
    );
    await queryRunner.query(
      `ALTER TABLE "saved_articles" DROP CONSTRAINT "FK_b9b90a61477d260e4d5db513d00"`,
    );
    await queryRunner.query(
      `ALTER TABLE "articles" DROP CONSTRAINT "FK_6515da4dff8db423ce4eb841490"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_085d540d9f418cfbdc7bd55bb1"`,
    );
    await queryRunner.query(`DROP TABLE "sessions"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e22a09c311adaa46656394c1bd"`,
    );
    await queryRunner.query(`DROP TABLE "saved_articles"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_6515da4dff8db423ce4eb84149"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9a4e8dd6b7dcf27a3b44cd3aa8"`,
    );
    await queryRunner.query(`DROP TABLE "articles"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
