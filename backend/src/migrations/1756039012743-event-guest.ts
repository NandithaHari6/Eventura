import { MigrationInterface, QueryRunner } from "typeorm";

export class EventGuest1756039012743 implements MigrationInterface {
    name = 'EventGuest1756039012743'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "guests" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "email" character varying, "phone_number" character varying, CONSTRAINT "PK_4948267e93869ddcc6b340a2c46" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "events" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "templateId" character varying NOT NULL, "hostId" integer, CONSTRAINT "PK_40731c7151fe4be3116e45ddf73" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "events_guests_guests" ("eventsId" integer NOT NULL, "guestsId" integer NOT NULL, CONSTRAINT "PK_aa016eac24a3b57aea35572cc37" PRIMARY KEY ("eventsId", "guestsId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_e401013c026622b0db3f5a2ae5" ON "events_guests_guests" ("eventsId") `);
        await queryRunner.query(`CREATE INDEX "IDX_23e0be2727aacd27e17d651ad4" ON "events_guests_guests" ("guestsId") `);
        await queryRunner.query(`ALTER TABLE "events" ADD CONSTRAINT "FK_0f28e0a95e9e9059be237b40c6f" FOREIGN KEY ("hostId") REFERENCES "hosts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "events_guests_guests" ADD CONSTRAINT "FK_e401013c026622b0db3f5a2ae5e" FOREIGN KEY ("eventsId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "events_guests_guests" ADD CONSTRAINT "FK_23e0be2727aacd27e17d651ad41" FOREIGN KEY ("guestsId") REFERENCES "guests"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "events_guests_guests" DROP CONSTRAINT "FK_23e0be2727aacd27e17d651ad41"`);
        await queryRunner.query(`ALTER TABLE "events_guests_guests" DROP CONSTRAINT "FK_e401013c026622b0db3f5a2ae5e"`);
        await queryRunner.query(`ALTER TABLE "events" DROP CONSTRAINT "FK_0f28e0a95e9e9059be237b40c6f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_23e0be2727aacd27e17d651ad4"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_e401013c026622b0db3f5a2ae5"`);
        await queryRunner.query(`DROP TABLE "events_guests_guests"`);
        await queryRunner.query(`DROP TABLE "events"`);
        await queryRunner.query(`DROP TABLE "guests"`);
    }

}
