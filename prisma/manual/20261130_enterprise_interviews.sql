BEGIN;
CREATE TABLE IF NOT EXISTS enterprise_interviews (
  id TEXT PRIMARY KEY,
  "tokenHash" TEXT NOT NULL UNIQUE,
  "businessName" TEXT NOT NULL,
  "participantName" TEXT NOT NULL,
  interviewer TEXT NOT NULL,
  location TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS enterprise_interview_sessions (
  id TEXT PRIMARY KEY,
  "interviewId" TEXT NOT NULL REFERENCES enterprise_interviews(id) ON DELETE RESTRICT,
  "sessionNumber" INTEGER NOT NULL CHECK ("sessionNumber" BETWEEN 1 AND 3),
  "formVersion" INTEGER NOT NULL,
  metadata JSONB NOT NULL,
  consent JSONB NOT NULL,
  "visitDate" DATE NOT NULL,
  "reportingMonth" TEXT NOT NULL,
  answers JSONB NOT NULL,
  "evidenceNote" TEXT NOT NULL,
  "answersDigest" TEXT NOT NULL,
  "notificationStatus" TEXT NOT NULL DEFAULT 'PENDING',
  "notificationId" TEXT,
  "notificationError" TEXT,
  "notificationTries" INTEGER NOT NULL DEFAULT 0,
  "lastAttemptAt" TIMESTAMP(3),
  "notifiedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("interviewId", "sessionNumber")
);
CREATE INDEX IF NOT EXISTS enterprise_interview_sessions_notification_status ON enterprise_interview_sessions("notificationStatus");
CREATE INDEX IF NOT EXISTS enterprise_interview_sessions_created_at ON enterprise_interview_sessions("createdAt");
COMMIT;
