import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialMigration1740000000000 implements MigrationInterface {
    name = 'InitialMigration1740000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        
        await queryRunner.query(`
            CREATE TABLE "users" (
                "id" SERIAL PRIMARY KEY,
                "balance" DECIMAL(12,2) NOT NULL DEFAULT 0,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "user_auth" (
                "id" SERIAL PRIMARY KEY,
                "user_id" INTEGER NOT NULL UNIQUE,
                "username" VARCHAR(32) UNIQUE NOT NULL,
                "passwordHash" VARCHAR(255) NOT NULL,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "fk_user_auth_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
            )
        `);

        await queryRunner.query(`CREATE TYPE "transaction_action_enum" AS ENUM('DEDUCT', 'ADD')`);

        await queryRunner.query(`
            CREATE TABLE "transaction_history" (
                "id" SERIAL PRIMARY KEY,
                "user_id" INTEGER NOT NULL,
                "action" "transaction_action_enum" NOT NULL,
                "amount" DECIMAL(12,2) NOT NULL,
                "ts" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "fk_user_history" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
            )
        `);

        await queryRunner.query(`CREATE INDEX "idx_history_user" ON "transaction_history"("user_id")`);

        // NOTE: No seed users in migrations. Create users via /auth/register.
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "idx_history_user"`);
        await queryRunner.query(`DROP TABLE "transaction_history"`);
        await queryRunner.query(`DROP TYPE "transaction_action_enum"`);
        await queryRunner.query(`DROP TABLE "user_auth"`);
        await queryRunner.query(`DROP TABLE "users"`);
    }
}
