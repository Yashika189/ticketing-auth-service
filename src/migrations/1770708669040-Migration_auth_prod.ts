import { MigrationInterface, QueryRunner } from "typeorm";

export class MigrationAuthProd1770708669040 implements MigrationInterface {
    name = 'MigrationAuthProd1770708669040'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_TIERS_STATUS_CREATED_AT"`);
        await queryRunner.query(`CREATE TYPE "public"."admin_sessions_usertype_enum" AS ENUM('ADMIN', 'USER', 'SUB_ADMIN')`);
        await queryRunner.query(`CREATE TYPE "public"."admin_sessions_devicetype_enum" AS ENUM('Web', 'Android', 'IOS')`);
        await queryRunner.query(`CREATE TABLE "admin_sessions" ("id" BIGSERIAL NOT NULL, "fullName" character varying, "email" character varying NOT NULL DEFAULT '', "userType" "public"."admin_sessions_usertype_enum" NOT NULL, "status" character varying NOT NULL DEFAULT 'ACTIVE', "accessTokenKey" character varying NOT NULL DEFAULT '', "refreshTokenKey" character varying NOT NULL DEFAULT '', "isLogin" boolean NOT NULL DEFAULT true, "lastLogin" bigint, "remoteAddress" character varying, "deviceToken" character varying, "deviceId" character varying NOT NULL DEFAULT '', "deviceType" "public"."admin_sessions_devicetype_enum" NOT NULL DEFAULT 'Web', "timezone" character varying DEFAULT 'IST', "language" character varying DEFAULT 'en', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "accessToken" character varying NOT NULL DEFAULT '', "userId" bigint NOT NULL, CONSTRAINT "PK_38bb553c2372215d48de2306c5e" PRIMARY KEY ("id")); COMMENT ON COLUMN "admin_sessions"."id" IS 'Primary key identifier'; COMMENT ON COLUMN "admin_sessions"."fullName" IS 'User''s complete name'; COMMENT ON COLUMN "admin_sessions"."email" IS 'User''s email address'; COMMENT ON COLUMN "admin_sessions"."userType" IS 'Type of user (USER, ADMIN, etc.)'; COMMENT ON COLUMN "admin_sessions"."status" IS 'Session status'; COMMENT ON COLUMN "admin_sessions"."accessTokenKey" IS 'Access token key'; COMMENT ON COLUMN "admin_sessions"."refreshTokenKey" IS 'Refresh token key'; COMMENT ON COLUMN "admin_sessions"."isLogin" IS 'Flag indicating if user is logged in'; COMMENT ON COLUMN "admin_sessions"."lastLogin" IS 'Timestamp of last login'; COMMENT ON COLUMN "admin_sessions"."remoteAddress" IS 'Remote IP address'; COMMENT ON COLUMN "admin_sessions"."deviceToken" IS 'Device push notification token'; COMMENT ON COLUMN "admin_sessions"."deviceId" IS 'Unique device identifier'; COMMENT ON COLUMN "admin_sessions"."deviceType" IS 'Platform type (WEB, IOS, ANDROID)'; COMMENT ON COLUMN "admin_sessions"."timezone" IS 'User''s timezone'; COMMENT ON COLUMN "admin_sessions"."language" IS 'User''s preferred language'; COMMENT ON COLUMN "admin_sessions"."createdAt" IS 'Timestamp when session was created'; COMMENT ON COLUMN "admin_sessions"."updatedAt" IS 'Timestamp when session was last updated'; COMMENT ON COLUMN "admin_sessions"."accessToken" IS 'Access token'; COMMENT ON COLUMN "admin_sessions"."userId" IS 'ID of the admin'`);
        await queryRunner.query(`CREATE INDEX "IDX_admin_sessions_userId_deviceId_userType_refreshTokenKey_isLogin" ON "admin_sessions" ("userId", "deviceId", "userType", "refreshTokenKey", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_admin_sessions_userId_deviceId_userType_accessTokenKey_isLogin" ON "admin_sessions" ("userId", "deviceId", "userType", "accessTokenKey", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_admin_sessions_deviceId_isLogin" ON "admin_sessions" ("deviceId", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_admin_sessions_refreshTokenKey_isLogin" ON "admin_sessions" ("refreshTokenKey", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_admin_sessions_accessTokenKey_isLogin" ON "admin_sessions" ("accessTokenKey", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_admin_sessions_userId_userType_isLogin" ON "admin_sessions" ("userId", "userType", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_admin_sessions_userId_deviceId_userType_isLogin" ON "admin_sessions" ("userId", "deviceId", "userType", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_admin_sessions_userId_deviceId" ON "admin_sessions" ("userId", "deviceId") `);
        await queryRunner.query(`CREATE INDEX "IDX_admin_sessions_userId_isLogin" ON "admin_sessions" ("userId", "isLogin") `);
        await queryRunner.query(`CREATE TYPE "public"."user_sessions_usertype_enum" AS ENUM('ADMIN', 'USER', 'SUB_ADMIN')`);
        await queryRunner.query(`CREATE TYPE "public"."user_sessions_devicetype_enum" AS ENUM('Web', 'Android', 'IOS')`);
        await queryRunner.query(`CREATE TABLE "user_sessions" ("id" BIGSERIAL NOT NULL, "fullName" character varying, "email" character varying NOT NULL DEFAULT '', "userType" "public"."user_sessions_usertype_enum" NOT NULL, "status" character varying NOT NULL DEFAULT 'ACTIVE', "accessTokenKey" character varying NOT NULL DEFAULT '', "refreshTokenKey" character varying NOT NULL DEFAULT '', "isLogin" boolean NOT NULL DEFAULT true, "lastLogin" bigint, "remoteAddress" character varying, "deviceToken" character varying, "deviceId" character varying NOT NULL DEFAULT '', "deviceType" "public"."user_sessions_devicetype_enum" NOT NULL DEFAULT 'Web', "timezone" character varying DEFAULT 'IST', "language" character varying DEFAULT 'en', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "accessToken" character varying NOT NULL DEFAULT '', "userId" bigint NOT NULL, CONSTRAINT "PK_e93e031a5fed190d4789b6bfd83" PRIMARY KEY ("id")); COMMENT ON COLUMN "user_sessions"."id" IS 'Primary key identifier'; COMMENT ON COLUMN "user_sessions"."fullName" IS 'User''s complete name'; COMMENT ON COLUMN "user_sessions"."email" IS 'User''s email address'; COMMENT ON COLUMN "user_sessions"."userType" IS 'Type of user (USER, ADMIN, etc.)'; COMMENT ON COLUMN "user_sessions"."status" IS 'Session status'; COMMENT ON COLUMN "user_sessions"."accessTokenKey" IS 'Access token key'; COMMENT ON COLUMN "user_sessions"."refreshTokenKey" IS 'Refresh token key'; COMMENT ON COLUMN "user_sessions"."isLogin" IS 'Flag indicating if user is logged in'; COMMENT ON COLUMN "user_sessions"."lastLogin" IS 'Timestamp of last login'; COMMENT ON COLUMN "user_sessions"."remoteAddress" IS 'Remote IP address'; COMMENT ON COLUMN "user_sessions"."deviceToken" IS 'Device push notification token'; COMMENT ON COLUMN "user_sessions"."deviceId" IS 'Unique device identifier'; COMMENT ON COLUMN "user_sessions"."deviceType" IS 'Platform type (WEB, IOS, ANDROID)'; COMMENT ON COLUMN "user_sessions"."timezone" IS 'User''s timezone'; COMMENT ON COLUMN "user_sessions"."language" IS 'User''s preferred language'; COMMENT ON COLUMN "user_sessions"."createdAt" IS 'Timestamp when session was created'; COMMENT ON COLUMN "user_sessions"."updatedAt" IS 'Timestamp when session was last updated'; COMMENT ON COLUMN "user_sessions"."accessToken" IS 'Access token'; COMMENT ON COLUMN "user_sessions"."userId" IS 'ID of the user'`);
        await queryRunner.query(`CREATE INDEX "IDX_user_sessions_userId_deviceId_userType_refreshTokenKey_isLogin" ON "user_sessions" ("userId", "deviceId", "userType", "refreshTokenKey", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_user_sessions_userId_deviceId_userType_accessTokenKey_isLogin" ON "user_sessions" ("userId", "deviceId", "userType", "accessTokenKey", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_user_sessions_deviceId_isLogin" ON "user_sessions" ("deviceId", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_user_sessions_refreshTokenKey_isLogin" ON "user_sessions" ("refreshTokenKey", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_user_sessions_accessTokenKey_isLogin" ON "user_sessions" ("accessTokenKey", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_user_sessions_userId_userType_isLogin" ON "user_sessions" ("userId", "userType", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_user_sessions_userId_deviceId_userType_isLogin" ON "user_sessions" ("userId", "deviceId", "userType", "isLogin") `);
        await queryRunner.query(`CREATE INDEX "IDX_user_sessions_userId_deviceId" ON "user_sessions" ("userId", "deviceId") `);
        await queryRunner.query(`CREATE INDEX "IDX_user_sessions_userId_isLogin" ON "user_sessions" ("userId", "isLogin") `);
        await queryRunner.query(`CREATE TYPE "public"."permission_endpoints_status_enum" AS ENUM('INACTIVE', 'ACTIVE', 'DELETED', 'BLOCKED')`);
        await queryRunner.query(`CREATE TABLE "permission_endpoints" ("id" BIGSERIAL NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "createdBy" bigint, "updatedBy" bigint, "deletedBy" bigint, "status" "public"."permission_endpoints_status_enum" NOT NULL DEFAULT 'ACTIVE', "endpoint" character varying NOT NULL, "method" character varying NOT NULL, "module" character varying NOT NULL, "action" character varying NOT NULL, "actionDescription" text, "permissionId" bigint, CONSTRAINT "UQ_1c52b320e0a72af81c7ff75cb8e" UNIQUE ("endpoint"), CONSTRAINT "PK_9fc1e5ac440cf47d68c0e026a38" PRIMARY KEY ("id")); COMMENT ON COLUMN "permission_endpoints"."endpoint" IS 'API endpoint path'; COMMENT ON COLUMN "permission_endpoints"."method" IS 'HTTP method (GET, POST, PUT, DELETE)'; COMMENT ON COLUMN "permission_endpoints"."module" IS 'Module this endpoint belongs to'; COMMENT ON COLUMN "permission_endpoints"."action" IS 'Action this endpoint performs'; COMMENT ON COLUMN "permission_endpoints"."actionDescription" IS 'Description of the action performed'; COMMENT ON COLUMN "permission_endpoints"."permissionId" IS 'ID of the permission'`);
        await queryRunner.query(`CREATE INDEX "IDX_1c52b320e0a72af81c7ff75cb8" ON "permission_endpoints" ("endpoint") `);
        await queryRunner.query(`CREATE INDEX "IDX_permission_endpoints_permissionId" ON "permission_endpoints" ("permissionId") `);
        await queryRunner.query(`CREATE INDEX "IDX_permission_endpoints_endpoint_method" ON "permission_endpoints" ("endpoint", "method") `);
        await queryRunner.query(`CREATE INDEX "IDX_permission_endpoints_endpoint" ON "permission_endpoints" ("endpoint") `);
        await queryRunner.query(`ALTER TABLE "tiers" DROP COLUMN "tierSettingId"`);
        await queryRunner.query(`ALTER TABLE "tiers" ALTER COLUMN "maxFrequencyRange" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "admin_sessions" ADD CONSTRAINT "FK_0a8efb09a4f3200e8b81c3ebec4" FOREIGN KEY ("userId") REFERENCES "admins"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_sessions" ADD CONSTRAINT "FK_55fa4db8406ed66bc7044328427" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "permission_endpoints" ADD CONSTRAINT "FK_53800d256ea031ef6a0be37572b" FOREIGN KEY ("createdBy") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "permission_endpoints" ADD CONSTRAINT "FK_2c1a31a48fa05c8e683f2afcc22" FOREIGN KEY ("updatedBy") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "permission_endpoints" ADD CONSTRAINT "FK_2abb3c88d7179202a6ee8ff693e" FOREIGN KEY ("deletedBy") REFERENCES "admins"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "permission_endpoints" ADD CONSTRAINT "FK_d78abefd56dce6744bcbbd36ff7" FOREIGN KEY ("permissionId") REFERENCES "permissions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "permission_endpoints" DROP CONSTRAINT "FK_d78abefd56dce6744bcbbd36ff7"`);
        await queryRunner.query(`ALTER TABLE "permission_endpoints" DROP CONSTRAINT "FK_2abb3c88d7179202a6ee8ff693e"`);
        await queryRunner.query(`ALTER TABLE "permission_endpoints" DROP CONSTRAINT "FK_2c1a31a48fa05c8e683f2afcc22"`);
        await queryRunner.query(`ALTER TABLE "permission_endpoints" DROP CONSTRAINT "FK_53800d256ea031ef6a0be37572b"`);
        await queryRunner.query(`ALTER TABLE "user_sessions" DROP CONSTRAINT "FK_55fa4db8406ed66bc7044328427"`);
        await queryRunner.query(`ALTER TABLE "admin_sessions" DROP CONSTRAINT "FK_0a8efb09a4f3200e8b81c3ebec4"`);
        await queryRunner.query(`ALTER TABLE "tiers" ALTER COLUMN "maxFrequencyRange" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "tiers" ADD "tierSettingId" character varying`);
        await queryRunner.query(`DROP INDEX "public"."IDX_permission_endpoints_endpoint"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_permission_endpoints_endpoint_method"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_permission_endpoints_permissionId"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_1c52b320e0a72af81c7ff75cb8"`);
        await queryRunner.query(`DROP TABLE "permission_endpoints"`);
        await queryRunner.query(`DROP TYPE "public"."permission_endpoints_status_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_user_sessions_userId_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_user_sessions_userId_deviceId"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_user_sessions_userId_deviceId_userType_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_user_sessions_userId_userType_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_user_sessions_accessTokenKey_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_user_sessions_refreshTokenKey_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_user_sessions_deviceId_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_user_sessions_userId_deviceId_userType_accessTokenKey_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_user_sessions_userId_deviceId_userType_refreshTokenKey_isLogin"`);
        await queryRunner.query(`DROP TABLE "user_sessions"`);
        await queryRunner.query(`DROP TYPE "public"."user_sessions_devicetype_enum"`);
        await queryRunner.query(`DROP TYPE "public"."user_sessions_usertype_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_admin_sessions_userId_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_admin_sessions_userId_deviceId"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_admin_sessions_userId_deviceId_userType_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_admin_sessions_userId_userType_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_admin_sessions_accessTokenKey_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_admin_sessions_refreshTokenKey_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_admin_sessions_deviceId_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_admin_sessions_userId_deviceId_userType_accessTokenKey_isLogin"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_admin_sessions_userId_deviceId_userType_refreshTokenKey_isLogin"`);
        await queryRunner.query(`DROP TABLE "admin_sessions"`);
        await queryRunner.query(`DROP TYPE "public"."admin_sessions_devicetype_enum"`);
        await queryRunner.query(`DROP TYPE "public"."admin_sessions_usertype_enum"`);
        await queryRunner.query(`CREATE INDEX "IDX_TIERS_STATUS_CREATED_AT" ON "tiers" ("createdAt", "status") `);
    }

}
