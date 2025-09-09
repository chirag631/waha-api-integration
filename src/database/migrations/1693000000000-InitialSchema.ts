// generated-with-ai
import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1693000000000 implements MigrationInterface {
  name = 'InitialSchema1693000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enums first
    await queryRunner.query(`
      CREATE TYPE "user_role_enum" AS ENUM ('TENANT_ADMIN', 'MANAGER', 'AGENT', 'AUDITOR')
    `);

    await queryRunner.query(`
      CREATE TYPE "session_status_enum" AS ENUM ('STOPPED', 'STARTING', 'SCAN_QR_CODE', 'WORKING', 'FAILED')
    `);

    await queryRunner.query(`
      CREATE TYPE "session_engine_enum" AS ENUM ('WEBJS', 'NOWEB', 'VENOM')
    `);

    await queryRunner.query(`
      CREATE TYPE "message_direction_enum" AS ENUM ('in', 'out')
    `);

    await queryRunner.query(`
      CREATE TYPE "message_status_enum" AS ENUM ('PENDING', 'SENT', 'DELIVERED', 'READ', 'FAILED')
    `);

    await queryRunner.query(`
      CREATE TYPE "message_type_enum" AS ENUM ('TEXT', 'IMAGE', 'DOCUMENT', 'AUDIO', 'VIDEO', 'LOCATION', 'CONTACT', 'STICKER')
    `);

    // Create tenants table
    await queryRunner.query(`
      CREATE TABLE "tenants" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(255) NOT NULL,
        "status" character varying(50) NOT NULL DEFAULT 'active',
        "config" jsonb,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_tenants_name" UNIQUE ("name"),
        CONSTRAINT "PK_tenants" PRIMARY KEY ("id")
      )
    `);

    // Create users table
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "tenant_id" uuid NOT NULL,
        "email" character varying(255) NOT NULL,
        "first_name" character varying(100) NOT NULL,
        "last_name" character varying(100) NOT NULL,
        "password_hash" character varying(255) NOT NULL,
        "role" "user_role_enum" NOT NULL DEFAULT 'AGENT',
        "is_active" boolean NOT NULL DEFAULT true,
        "last_login_at" TIMESTAMP,
        "failed_login_attempts" integer NOT NULL DEFAULT 0,
        "locked_until" TIMESTAMP,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "FK_users_tenant" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE
      )
    `);

    // Create unique index for tenant_id + email
    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_users_tenant_email" ON "users" ("tenant_id", "email")
    `);

    // Create waha_sessions table
    await queryRunner.query(`
      CREATE TABLE "waha_sessions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "tenant_id" uuid NOT NULL,
        "external_session_id" character varying(255) NOT NULL,
        "name" character varying(255) NOT NULL,
        "status" "session_status_enum" NOT NULL DEFAULT 'STOPPED',
        "engine" "session_engine_enum" NOT NULL DEFAULT 'WEBJS',
        "qr_code" text,
        "phone_number" character varying(20),
        "config" jsonb,
        "meta" jsonb,
        "last_error" text,
        "last_active_at" TIMESTAMP,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_waha_sessions" PRIMARY KEY ("id"),
        CONSTRAINT "FK_waha_sessions_tenant" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE
      )
    `);

    // Create unique index for tenant_id + external_session_id
    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_waha_sessions_tenant_external" ON "waha_sessions" ("tenant_id", "external_session_id")
    `);

    // Create messages table
    await queryRunner.query(`
      CREATE TABLE "messages" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "tenant_id" uuid NOT NULL,
        "session_id" uuid NOT NULL,
        "direction" "message_direction_enum" NOT NULL,
        "type" "message_type_enum" NOT NULL DEFAULT 'TEXT',
        "to_msisdn" character varying(20) NOT NULL,
        "from_msisdn" character varying(20) NOT NULL,
        "body" text NOT NULL,
        "status" "message_status_enum" NOT NULL DEFAULT 'PENDING',
        "external_id" character varying(255),
        "raw" jsonb,
        "metadata" jsonb,
        "error_message" text,
        "retry_count" integer NOT NULL DEFAULT 0,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_messages" PRIMARY KEY ("id"),
        CONSTRAINT "FK_messages_tenant" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_messages_session" FOREIGN KEY ("session_id") REFERENCES "waha_sessions"("id") ON DELETE CASCADE
      )
    `);

    // Create indexes for messages
    await queryRunner.query(`
      CREATE INDEX "IDX_messages_tenant_created" ON "messages" ("tenant_id", "created_at")
    `);
    
    await queryRunner.query(`
      CREATE INDEX "IDX_messages_session_created" ON "messages" ("session_id", "created_at")
    `);
    
    await queryRunner.query(`
      CREATE INDEX "IDX_messages_direction_status" ON "messages" ("direction", "status")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop tables in reverse order
    await queryRunner.query(`DROP TABLE "messages"`);
    await queryRunner.query(`DROP TABLE "waha_sessions"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "tenants"`);

    // Drop enums
    await queryRunner.query(`DROP TYPE "message_type_enum"`);
    await queryRunner.query(`DROP TYPE "message_status_enum"`);
    await queryRunner.query(`DROP TYPE "message_direction_enum"`);
    await queryRunner.query(`DROP TYPE "session_engine_enum"`);
    await queryRunner.query(`DROP TYPE "session_status_enum"`);
    await queryRunner.query(`DROP TYPE "user_role_enum"`);
  }
}
