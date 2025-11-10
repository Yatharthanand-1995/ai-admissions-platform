-- CreateTable
CREATE TABLE "countries" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "code3" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "flag_emoji" TEXT,
    "currency" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "is_popular" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "countries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "universities" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "short_name" TEXT,
    "country_id" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT,
    "website" TEXT,
    "logo_url" TEXT,
    "ranking" INTEGER,
    "description" TEXT,
    "established_year" INTEGER,
    "type" TEXT NOT NULL,
    "student_count" INTEGER,
    "international_student_count" INTEGER,
    "acceptance_rate" DECIMAL(5,2),
    "is_partner" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "universities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "programs" (
    "id" TEXT NOT NULL,
    "university_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "degree" TEXT NOT NULL,
    "field" TEXT NOT NULL,
    "sub_field" TEXT,
    "duration" INTEGER NOT NULL,
    "description" TEXT,
    "overview" TEXT,
    "curriculum" TEXT,
    "admission_requirements" TEXT,
    "career_outlook" TEXT,
    "language" TEXT NOT NULL DEFAULT 'English',
    "delivery_mode" TEXT NOT NULL DEFAULT 'On-campus',
    "is_popular" BOOLEAN NOT NULL DEFAULT false,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "programs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "program_costs" (
    "id" TEXT NOT NULL,
    "program_id" TEXT NOT NULL,
    "tuition_fee" DECIMAL(10,2) NOT NULL,
    "currency" TEXT NOT NULL,
    "application_fee" DECIMAL(8,2),
    "living_cost_min" DECIMAL(10,2),
    "living_cost_max" DECIMAL(10,2),
    "student_type" TEXT NOT NULL DEFAULT 'International',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "program_costs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "program_intakes" (
    "id" TEXT NOT NULL,
    "program_id" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "is_open" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "program_intakes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "program_deadlines" (
    "id" TEXT NOT NULL,
    "intake_id" TEXT NOT NULL,
    "program_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "deadline" TIMESTAMP(3) NOT NULL,
    "is_rolling" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "program_deadlines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "program_requirements" (
    "id" TEXT NOT NULL,
    "program_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "minimum_value" TEXT,
    "is_required" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "program_requirements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "program_features" (
    "id" TEXT NOT NULL,
    "program_id" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "program_features_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "countries_name_key" ON "countries"("name");

-- CreateIndex
CREATE UNIQUE INDEX "countries_code_key" ON "countries"("code");

-- CreateIndex
CREATE UNIQUE INDEX "countries_code3_key" ON "countries"("code3");

-- CreateIndex
CREATE INDEX "programs_university_id_idx" ON "programs"("university_id");

-- CreateIndex
CREATE INDEX "programs_field_idx" ON "programs"("field");

-- CreateIndex
CREATE INDEX "programs_degree_idx" ON "programs"("degree");

-- CreateIndex
CREATE INDEX "program_costs_program_id_idx" ON "program_costs"("program_id");

-- CreateIndex
CREATE INDEX "program_intakes_program_id_idx" ON "program_intakes"("program_id");

-- CreateIndex
CREATE INDEX "program_intakes_season_year_idx" ON "program_intakes"("season", "year");

-- CreateIndex
CREATE INDEX "program_deadlines_program_id_idx" ON "program_deadlines"("program_id");

-- CreateIndex
CREATE INDEX "program_deadlines_intake_id_idx" ON "program_deadlines"("intake_id");

-- CreateIndex
CREATE INDEX "program_requirements_program_id_idx" ON "program_requirements"("program_id");

-- CreateIndex
CREATE INDEX "program_features_program_id_idx" ON "program_features"("program_id");

-- AddForeignKey
ALTER TABLE "universities" ADD CONSTRAINT "universities_country_id_fkey" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programs" ADD CONSTRAINT "programs_university_id_fkey" FOREIGN KEY ("university_id") REFERENCES "universities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_costs" ADD CONSTRAINT "program_costs_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_intakes" ADD CONSTRAINT "program_intakes_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_deadlines" ADD CONSTRAINT "program_deadlines_intake_id_fkey" FOREIGN KEY ("intake_id") REFERENCES "program_intakes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_deadlines" ADD CONSTRAINT "program_deadlines_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_requirements" ADD CONSTRAINT "program_requirements_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_features" ADD CONSTRAINT "program_features_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
