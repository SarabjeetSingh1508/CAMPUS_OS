CREATE TYPE "AccountRole" AS ENUM ('admin', 'teacher', 'student', 'parent');

CREATE TABLE "AuthAccount" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "AccountRole" NOT NULL,
    "failedAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "adminId" TEXT,
    "teacherId" TEXT,
    "studentId" TEXT,
    "parentId" TEXT,
    CONSTRAINT "AuthAccount_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuthSession" (
    "tokenHash" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AuthSession_pkey" PRIMARY KEY ("tokenHash")
);

CREATE UNIQUE INDEX "AuthAccount_username_key" ON "AuthAccount"("username");
CREATE UNIQUE INDEX "AuthAccount_adminId_key" ON "AuthAccount"("adminId");
CREATE UNIQUE INDEX "AuthAccount_teacherId_key" ON "AuthAccount"("teacherId");
CREATE UNIQUE INDEX "AuthAccount_studentId_key" ON "AuthAccount"("studentId");
CREATE UNIQUE INDEX "AuthAccount_parentId_key" ON "AuthAccount"("parentId");
CREATE INDEX "AuthSession_accountId_idx" ON "AuthSession"("accountId");
CREATE INDEX "AuthSession_expiresAt_idx" ON "AuthSession"("expiresAt");

ALTER TABLE "AuthAccount" ADD CONSTRAINT "AuthAccount_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AuthAccount" ADD CONSTRAINT "AuthAccount_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AuthAccount" ADD CONSTRAINT "AuthAccount_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AuthAccount" ADD CONSTRAINT "AuthAccount_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Parent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AuthSession" ADD CONSTRAINT "AuthSession_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "AuthAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Accounts belong to exactly one profile corresponding to their role.
-- Public student accounts may wait for an administrator to link a profile.
ALTER TABLE "AuthAccount" ADD CONSTRAINT "AuthAccount_role_profile_check" CHECK (
    (role = 'admin' AND "adminId" IS NOT NULL AND "teacherId" IS NULL AND "studentId" IS NULL AND "parentId" IS NULL)
    OR (role = 'teacher' AND "adminId" IS NULL AND "teacherId" IS NOT NULL AND "studentId" IS NULL AND "parentId" IS NULL)
    OR (role = 'student' AND "adminId" IS NULL AND "teacherId" IS NULL AND "parentId" IS NULL)
    OR (role = 'parent' AND "adminId" IS NULL AND "teacherId" IS NULL AND "studentId" IS NULL AND "parentId" IS NOT NULL)
);
