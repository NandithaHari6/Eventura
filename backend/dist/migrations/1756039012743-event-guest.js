"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventGuest1756039012743 = void 0;
class EventGuest1756039012743 {
    constructor() {
        this.name = 'EventGuest1756039012743';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`CREATE TABLE "guests" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "email" character varying, "phone_number" character varying, CONSTRAINT "PK_4948267e93869ddcc6b340a2c46" PRIMARY KEY ("id"))`);
            yield queryRunner.query(`CREATE TABLE "events" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "templateId" character varying NOT NULL, "hostId" integer, CONSTRAINT "PK_40731c7151fe4be3116e45ddf73" PRIMARY KEY ("id"))`);
            yield queryRunner.query(`CREATE TABLE "events_guests_guests" ("eventsId" integer NOT NULL, "guestsId" integer NOT NULL, CONSTRAINT "PK_aa016eac24a3b57aea35572cc37" PRIMARY KEY ("eventsId", "guestsId"))`);
            yield queryRunner.query(`CREATE INDEX "IDX_e401013c026622b0db3f5a2ae5" ON "events_guests_guests" ("eventsId") `);
            yield queryRunner.query(`CREATE INDEX "IDX_23e0be2727aacd27e17d651ad4" ON "events_guests_guests" ("guestsId") `);
            yield queryRunner.query(`ALTER TABLE "events" ADD CONSTRAINT "FK_0f28e0a95e9e9059be237b40c6f" FOREIGN KEY ("hostId") REFERENCES "hosts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
            yield queryRunner.query(`ALTER TABLE "events_guests_guests" ADD CONSTRAINT "FK_e401013c026622b0db3f5a2ae5e" FOREIGN KEY ("eventsId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
            yield queryRunner.query(`ALTER TABLE "events_guests_guests" ADD CONSTRAINT "FK_23e0be2727aacd27e17d651ad41" FOREIGN KEY ("guestsId") REFERENCES "guests"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`ALTER TABLE "events_guests_guests" DROP CONSTRAINT "FK_23e0be2727aacd27e17d651ad41"`);
            yield queryRunner.query(`ALTER TABLE "events_guests_guests" DROP CONSTRAINT "FK_e401013c026622b0db3f5a2ae5e"`);
            yield queryRunner.query(`ALTER TABLE "events" DROP CONSTRAINT "FK_0f28e0a95e9e9059be237b40c6f"`);
            yield queryRunner.query(`DROP INDEX "public"."IDX_23e0be2727aacd27e17d651ad4"`);
            yield queryRunner.query(`DROP INDEX "public"."IDX_e401013c026622b0db3f5a2ae5"`);
            yield queryRunner.query(`DROP TABLE "events_guests_guests"`);
            yield queryRunner.query(`DROP TABLE "events"`);
            yield queryRunner.query(`DROP TABLE "guests"`);
        });
    }
}
exports.EventGuest1756039012743 = EventGuest1756039012743;
