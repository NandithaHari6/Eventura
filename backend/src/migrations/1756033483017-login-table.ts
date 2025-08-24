import { MigrationInterface, QueryRunner } from "typeorm";

export class LoginTable1756033483017 implements MigrationInterface {
    name = 'LoginTable1756033483017'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "hosts" ("id" SERIAL NOT NULL, "email" character varying NOT NULL, "password" character varying NOT NULL, CONSTRAINT "UQ_3be9b571ae3c63a9a4a2c1f5317" UNIQUE ("email"), CONSTRAINT "PK_c4bcf0826e0e2847faee4da1746" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "hosts"`);
    }

}
