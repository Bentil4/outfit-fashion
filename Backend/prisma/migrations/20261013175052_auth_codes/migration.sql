-- CreateEnum
CREATE TYPE "AuthCodePurpose" AS ENUM ('login', 'reset');

-- CreateTable
CREATE TABLE "auth_codes" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "purpose" "AuthCodePurpose" NOT NULL,
    "codeHash" TEXT NOT NULL,
    "pendingTokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "consumedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_codes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "auth_codes_pendingTokenHash_key" ON "auth_codes"("pendingTokenHash");

-- CreateIndex
CREATE INDEX "auth_codes_userId_purpose_idx" ON "auth_codes"("userId", "purpose");

-- AddForeignKey
ALTER TABLE "auth_codes" ADD CONSTRAINT "auth_codes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- One active (unconsumed) code per user and purpose; Prisma cannot declare partial indexes.
CREATE UNIQUE INDEX "auth_codes_one_active_per_user_purpose"
  ON "auth_codes"("userId", "purpose")
  WHERE "consumedAt" IS NULL;
