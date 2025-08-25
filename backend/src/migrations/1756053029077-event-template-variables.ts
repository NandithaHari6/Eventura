import { MigrationInterface, QueryRunner } from "typeorm";

export class EventTemplateVariables1756053029077 implements MigrationInterface {
    name = 'EventTemplateVariables1756053029077'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "guests" ADD "templateData" jsonb`);
        await queryRunner.query(`ALTER TABLE "events" ADD "templateVariables" jsonb`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "events" DROP COLUMN "templateVariables"`);
        await queryRunner.query(`ALTER TABLE "guests" DROP COLUMN "templateData"`);
    }

}
