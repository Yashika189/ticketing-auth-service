import { MigrationInterface, QueryRunner } from "typeorm";

export class MigrationModelUpdate1756806664747 implements MigrationInterface {
    name = 'MigrationModelUpdate1756806664747'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_sessions" DROP COLUMN "id"`);
        await queryRunner.query(`ALTER TABLE "user_sessions" ADD "id" BIGSERIAL NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_sessions" ADD CONSTRAINT "PK_e93e031a5fed190d4789b6bfd83" PRIMARY KEY ("id")`);
        await queryRunner.query(`ALTER TABLE "admin_sessions" DROP CONSTRAINT "FK_0a8efb09a4f3200e8b81c3ebec4"`);
        await queryRunner.query(`ALTER TABLE "admins" DROP COLUMN "id"`);
        await queryRunner.query(`ALTER TABLE "admins" ADD "id" BIGSERIAL NOT NULL`);
        await queryRunner.query(`ALTER TABLE "admins" ADD CONSTRAINT "PK_e3b38270c97a854c48d2e80874e" PRIMARY KEY ("id")`);
        await queryRunner.query(`ALTER TABLE "admin_sessions" DROP COLUMN "id"`);
        await queryRunner.query(`ALTER TABLE "admin_sessions" ADD "id" BIGSERIAL NOT NULL`);
        await queryRunner.query(`ALTER TABLE "admin_sessions" ADD CONSTRAINT "PK_38bb553c2372215d48de2306c5e" PRIMARY KEY ("id")`);
        await queryRunner.query(`ALTER TABLE "admin_sessions" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "admin_sessions" ADD "userId" bigint`);
        await queryRunner.query(`ALTER TABLE "admin_sessions" ADD CONSTRAINT "FK_0a8efb09a4f3200e8b81c3ebec4" FOREIGN KEY ("userId") REFERENCES "admins"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_de96fb40739e191029b71792a5a"`);
        await queryRunner.query(`ALTER TABLE "user_sessions" DROP CONSTRAINT "PK_e93e031a5fed190d4789b6bfd83"`);
        await queryRunner.query(`ALTER TABLE "user_sessions" DROP COLUMN "id"`);
        await queryRunner.query(`ALTER TABLE "user_sessions" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "user_sessions" ADD CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("id")`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "tierId"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "tierId" uuid`);
        await queryRunner.query(`ALTER TABLE "tiers" DROP CONSTRAINT "PK_908405492b9b2c2ae1cea1e1cc0"`);
        await queryRunner.query(`ALTER TABLE "tiers" DROP COLUMN "id"`);
        await queryRunner.query(`ALTER TABLE "tiers" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "tiers" ADD CONSTRAINT "PK_908405492b9b2c2ae1cea1e1cc0" PRIMARY KEY ("id")`);
        await queryRunner.query(`CREATE INDEX "users_full_phone_no" ON "users" ("fullPhoneNo") `);
        await queryRunner.query(`CREATE INDEX "users_full_name" ON "users" ("fullName") `);
    }

}
