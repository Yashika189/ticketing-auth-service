import { MigrationInterface, QueryRunner } from "typeorm";

export class MigrationAug291756460563295 implements MigrationInterface {
    name = 'MigrationAug291756460563295'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "admins" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL DEFAULT '', "password" character varying NOT NULL DEFAULT '', "salt" character varying NOT NULL DEFAULT '', "fullName" character varying, "userType" character varying NOT NULL DEFAULT 'ADMIN', "status" character varying NOT NULL DEFAULT 'ACTIVE', "profilePicture" character varying, "roleId" uuid, "branchId" uuid, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_e3b38270c97a854c48d2e80874e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."admin_sessions_usertype_enum" AS ENUM('ADMIN', 'USER', 'SUB_ADMIN')`);
        await queryRunner.query(`CREATE TYPE "public"."admin_sessions_devicetype_enum" AS ENUM('Web', 'Android', 'IOS')`);
        await queryRunner.query(`CREATE TABLE "admin_sessions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fullName" character varying, "email" character varying NOT NULL DEFAULT '', "userType" "public"."admin_sessions_usertype_enum" NOT NULL, "status" character varying NOT NULL DEFAULT 'ACTIVE', "accessTokenKey" character varying NOT NULL DEFAULT '', "refreshTokenKey" character varying NOT NULL DEFAULT '', "isLogin" boolean NOT NULL DEFAULT true, "lastLogin" bigint, "remoteAddress" character varying, "deviceToken" character varying, "deviceId" character varying NOT NULL DEFAULT '', "deviceType" "public"."admin_sessions_devicetype_enum" NOT NULL DEFAULT 'Web', "timezone" character varying DEFAULT 'IST', "language" character varying DEFAULT 'en', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid NOT NULL, CONSTRAINT "PK_38bb553c2372215d48de2306c5e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."users_usertype_enum" AS ENUM('ADMIN', 'USER', 'SUB_ADMIN')`);
        await queryRunner.query(`CREATE TYPE "public"."users_status_enum" AS ENUM('INACTIVE', 'ACTIVE', 'DELETED', 'BLOCKED')`);
        await queryRunner.query(`CREATE TYPE "public"."users_logintype_enum" AS ENUM('EMAIL', 'PHONE')`);
        await queryRunner.query(`CREATE TYPE "public"."users_gender_enum" AS ENUM('MALE', 'FEMALE', 'OTHER')`);
        await queryRunner.query(`CREATE TYPE "public"."users_selectedlanguage_enum" AS ENUM('en', 'ar')`);
        await queryRunner.query(`CREATE TYPE "public"."users_platform_enum" AS ENUM('Web', 'Android', 'IOS')`);
        await queryRunner.query(`CREATE TYPE "public"."users_socialaccounttype_enum" AS ENUM('GOOGLE', 'APPLE')`);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fullName" character varying, "profilePicture" character varying, "email" character varying, "countryCode" character varying, "phone" character varying, "fullPhoneNo" character varying, "password" character varying, "userType" "public"."users_usertype_enum" NOT NULL DEFAULT 'USER', "status" "public"."users_status_enum" NOT NULL DEFAULT 'ACTIVE', "isFirstLogin" boolean NOT NULL DEFAULT true, "deletedByAdmin" boolean NOT NULL DEFAULT false, "loginType" "public"."users_logintype_enum", "gender" "public"."users_gender_enum", "selectedLanguage" "public"."users_selectedlanguage_enum" NOT NULL DEFAULT 'en', "dob" character varying, "isGuest" boolean NOT NULL DEFAULT false, "guestId" character varying, "platform" "public"."users_platform_enum", "customerId" character varying, "points" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "socialAccountType" "public"."users_socialaccounttype_enum", "socialAccountId" character varying, CONSTRAINT "UQ_d2209938fa1d4351fe1f52debf8" UNIQUE ("fullPhoneNo"), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_4b2bf18167e94dce386d714c67" ON "users" ("fullName") `);
        await queryRunner.query(`CREATE INDEX "IDX_d2209938fa1d4351fe1f52debf" ON "users" ("fullPhoneNo") `);
        await queryRunner.query(`CREATE TYPE "public"."user_sessions_usertype_enum" AS ENUM('ADMIN', 'USER', 'SUB_ADMIN')`);
        await queryRunner.query(`CREATE TYPE "public"."user_sessions_devicetype_enum" AS ENUM('Web', 'Android', 'IOS')`);
        await queryRunner.query(`CREATE TABLE "user_sessions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fullName" character varying, "email" character varying NOT NULL DEFAULT '', "userType" "public"."user_sessions_usertype_enum" NOT NULL, "status" character varying NOT NULL DEFAULT 'ACTIVE', "accessTokenKey" character varying NOT NULL DEFAULT '', "refreshTokenKey" character varying NOT NULL DEFAULT '', "isLogin" boolean NOT NULL DEFAULT true, "lastLogin" bigint, "remoteAddress" character varying, "deviceToken" character varying, "deviceId" character varying NOT NULL DEFAULT '', "deviceType" "public"."user_sessions_devicetype_enum" NOT NULL DEFAULT 'Web', "timezone" character varying DEFAULT 'IST', "language" character varying DEFAULT 'en', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid NOT NULL, CONSTRAINT "PK_e93e031a5fed190d4789b6bfd83" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "admin_sessions" ADD CONSTRAINT "FK_0a8efb09a4f3200e8b81c3ebec4" FOREIGN KEY ("userId") REFERENCES "admins"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_sessions" ADD CONSTRAINT "FK_55fa4db8406ed66bc7044328427" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_sessions" DROP CONSTRAINT "FK_55fa4db8406ed66bc7044328427"`);
        await queryRunner.query(`ALTER TABLE "admin_sessions" DROP CONSTRAINT "FK_0a8efb09a4f3200e8b81c3ebec4"`);
        await queryRunner.query(`DROP TABLE "user_sessions"`);
        await queryRunner.query(`DROP TYPE "public"."user_sessions_devicetype_enum"`);
        await queryRunner.query(`DROP TYPE "public"."user_sessions_usertype_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d2209938fa1d4351fe1f52debf"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_4b2bf18167e94dce386d714c67"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_socialaccounttype_enum"`);
        await queryRunner.query(`DROP TYPE "public"."users_platform_enum"`);
        await queryRunner.query(`DROP TYPE "public"."users_selectedlanguage_enum"`);
        await queryRunner.query(`DROP TYPE "public"."users_gender_enum"`);
        await queryRunner.query(`DROP TYPE "public"."users_logintype_enum"`);
        await queryRunner.query(`DROP TYPE "public"."users_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."users_usertype_enum"`);
        await queryRunner.query(`DROP TABLE "admin_sessions"`);
        await queryRunner.query(`DROP TYPE "public"."admin_sessions_devicetype_enum"`);
        await queryRunner.query(`DROP TYPE "public"."admin_sessions_usertype_enum"`);
        await queryRunner.query(`DROP TABLE "admins"`);
    }

}
