-- AlterTable
ALTER TABLE "education_history" ALTER COLUMN "gpa" SET DATA TYPE DECIMAL(5,2),
ALTER COLUMN "gpa_scale" SET DATA TYPE DECIMAL(5,2);

-- AlterTable
ALTER TABLE "user_profiles" ALTER COLUMN "gpa" SET DATA TYPE DECIMAL(5,2),
ALTER COLUMN "gpa_scale" SET DATA TYPE DECIMAL(5,2);

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "notification_preferences" JSONB DEFAULT '{"email": {"deadlineReminders": true, "taskReminders": true, "weeklyDigest": true}, "push": {"enabled": false}}';
