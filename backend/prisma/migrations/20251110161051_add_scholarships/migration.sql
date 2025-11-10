-- CreateTable
CREATE TABLE "scholarships" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "amount_currency" TEXT NOT NULL,
    "amount_type" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "university_id" TEXT,
    "program_id" TEXT,
    "country_id" TEXT,
    "application_deadline" TIMESTAMP(3),
    "application_url" TEXT,
    "application_process" TEXT,
    "documents_required" TEXT[],
    "number_of_awards" INTEGER,
    "renewable" BOOLEAN NOT NULL DEFAULT false,
    "renewal_criteria" TEXT,
    "contact_email" TEXT,
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "scholarships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scholarship_eligibility" (
    "id" TEXT NOT NULL,
    "scholarship_id" TEXT NOT NULL,
    "criteria_type" TEXT NOT NULL,
    "criteria_name" TEXT NOT NULL,
    "criteria_value" TEXT,
    "operator" TEXT NOT NULL,
    "is_required" BOOLEAN NOT NULL DEFAULT true,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "scholarship_eligibility_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "saved_scholarships" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "scholarship_id" TEXT NOT NULL,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'interested',
    "applied_at" TIMESTAMP(3),
    "awarded_at" TIMESTAMP(3),
    "award_amount" DECIMAL(10,2),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "saved_scholarships_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "scholarships_university_id_idx" ON "scholarships"("university_id");

-- CreateIndex
CREATE INDEX "scholarships_program_id_idx" ON "scholarships"("program_id");

-- CreateIndex
CREATE INDEX "scholarships_type_idx" ON "scholarships"("type");

-- CreateIndex
CREATE INDEX "scholarships_provider_idx" ON "scholarships"("provider");

-- CreateIndex
CREATE INDEX "scholarship_eligibility_scholarship_id_idx" ON "scholarship_eligibility"("scholarship_id");

-- CreateIndex
CREATE INDEX "saved_scholarships_user_id_idx" ON "saved_scholarships"("user_id");

-- CreateIndex
CREATE INDEX "saved_scholarships_scholarship_id_idx" ON "saved_scholarships"("scholarship_id");

-- CreateIndex
CREATE UNIQUE INDEX "saved_scholarships_user_id_scholarship_id_key" ON "saved_scholarships"("user_id", "scholarship_id");

-- AddForeignKey
ALTER TABLE "scholarships" ADD CONSTRAINT "scholarships_university_id_fkey" FOREIGN KEY ("university_id") REFERENCES "universities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scholarship_eligibility" ADD CONSTRAINT "scholarship_eligibility_scholarship_id_fkey" FOREIGN KEY ("scholarship_id") REFERENCES "scholarships"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_scholarships" ADD CONSTRAINT "saved_scholarships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_scholarships" ADD CONSTRAINT "saved_scholarships_scholarship_id_fkey" FOREIGN KEY ("scholarship_id") REFERENCES "scholarships"("id") ON DELETE CASCADE ON UPDATE CASCADE;
