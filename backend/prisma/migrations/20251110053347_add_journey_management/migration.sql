-- CreateTable
CREATE TABLE "saved_programs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "program_id" TEXT NOT NULL,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'interested',
    "applied_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "saved_programs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journey_tasks" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "priority" TEXT NOT NULL DEFAULT 'medium',
    "due_date" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "program_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "journey_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "saved_programs_user_id_idx" ON "saved_programs"("user_id");

-- CreateIndex
CREATE INDEX "saved_programs_program_id_idx" ON "saved_programs"("program_id");

-- CreateIndex
CREATE UNIQUE INDEX "saved_programs_user_id_program_id_key" ON "saved_programs"("user_id", "program_id");

-- CreateIndex
CREATE INDEX "journey_tasks_user_id_idx" ON "journey_tasks"("user_id");

-- CreateIndex
CREATE INDEX "journey_tasks_status_idx" ON "journey_tasks"("status");

-- CreateIndex
CREATE INDEX "journey_tasks_due_date_idx" ON "journey_tasks"("due_date");

-- AddForeignKey
ALTER TABLE "saved_programs" ADD CONSTRAINT "saved_programs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_programs" ADD CONSTRAINT "saved_programs_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_tasks" ADD CONSTRAINT "journey_tasks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
