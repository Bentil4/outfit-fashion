-- AlterTable
ALTER TABLE "auth_codes" ADD COLUMN "loginStartedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Existing codes started their login when they were created.
UPDATE "auth_codes" SET "loginStartedAt" = "createdAt";
