import { PrismaClient } from '@prisma/client';
import { seedPrograms } from './seed-programs';
import { seedScholarships } from './seed-scholarships';
import { seedMajorScholarships } from './seed-major-scholarships';
import { seedComprehensiveUniversities } from './seeds/comprehensive-universities.seed';
import { seedComprehensivePrograms } from './seeds/comprehensive-programs.seed';
import { seedComprehensiveScholarships } from './seeds/comprehensive-scholarships.seed';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data in correct order
  console.log('🗑️  Clearing existing data...');

  // Phase 4: Clear scholarships
  await prisma.savedScholarship.deleteMany();
  await prisma.scholarshipEligibility.deleteMany();
  await prisma.scholarship.deleteMany();

  // Phase 3: Clear journey data
  await prisma.journeyTask.deleteMany();
  await prisma.savedProgram.deleteMany();

  // Phase 2: Clear programs
  await prisma.programFeature.deleteMany();
  await prisma.programRequirement.deleteMany();
  await prisma.programDeadline.deleteMany();
  await prisma.programIntake.deleteMany();
  await prisma.programCost.deleteMany();
  await prisma.program.deleteMany();
  await prisma.university.deleteMany();
  await prisma.country.deleteMany();

  // ============================================
  // SEED COUNTRIES
  // ============================================
  console.log('🌍 Seeding countries...');

  const countries = await Promise.all([
    prisma.country.create({
      data: {
        name: 'United States',
        code: 'US',
        code3: 'USA',
        region: 'North America',
        flagEmoji: '🇺🇸',
        currency: 'USD',
        language: 'English',
        isPopular: true,
      },
    }),
    prisma.country.create({
      data: {
        name: 'United Kingdom',
        code: 'GB',
        code3: 'GBR',
        region: 'Europe',
        flagEmoji: '🇬🇧',
        currency: 'GBP',
        language: 'English',
        isPopular: true,
      },
    }),
    prisma.country.create({
      data: {
        name: 'Canada',
        code: 'CA',
        code3: 'CAN',
        region: 'North America',
        flagEmoji: '🇨🇦',
        currency: 'CAD',
        language: 'English',
        isPopular: true,
      },
    }),
    prisma.country.create({
      data: {
        name: 'Australia',
        code: 'AU',
        code3: 'AUS',
        region: 'Oceania',
        flagEmoji: '🇦🇺',
        currency: 'AUD',
        language: 'English',
        isPopular: true,
      },
    }),
    prisma.country.create({
      data: {
        name: 'Germany',
        code: 'DE',
        code3: 'DEU',
        region: 'Europe',
        flagEmoji: '🇩🇪',
        currency: 'EUR',
        language: 'German',
        isPopular: true,
      },
    }),
    prisma.country.create({
      data: {
        name: 'France',
        code: 'FR',
        code3: 'FRA',
        region: 'Europe',
        flagEmoji: '🇫🇷',
        currency: 'EUR',
        language: 'French',
        isPopular: false,
      },
    }),
    prisma.country.create({
      data: {
        name: 'Netherlands',
        code: 'NL',
        code3: 'NLD',
        region: 'Europe',
        flagEmoji: '🇳🇱',
        currency: 'EUR',
        language: 'Dutch',
        isPopular: false,
      },
    }),
    prisma.country.create({
      data: {
        name: 'Singapore',
        code: 'SG',
        code3: 'SGP',
        region: 'Asia',
        flagEmoji: '🇸🇬',
        currency: 'SGD',
        language: 'English',
        isPopular: false,
      },
    }),
    prisma.country.create({
      data: {
        name: 'Ireland',
        code: 'IE',
        code3: 'IRL',
        region: 'Europe',
        flagEmoji: '🇮🇪',
        currency: 'EUR',
        language: 'English',
        isPopular: false,
      },
    }),
    prisma.country.create({
      data: {
        name: 'New Zealand',
        code: 'NZ',
        code3: 'NZL',
        region: 'Oceania',
        flagEmoji: '🇳🇿',
        currency: 'NZD',
        language: 'English',
        isPopular: false,
      },
    }),
    prisma.country.create({
      data: {
        name: 'Sweden',
        code: 'SE',
        code3: 'SWE',
        region: 'Europe',
        flagEmoji: '🇸🇪',
        currency: 'SEK',
        language: 'Swedish',
        isPopular: false,
      },
    }),
    prisma.country.create({
      data: {
        name: 'Switzerland',
        code: 'CH',
        code3: 'CHE',
        region: 'Europe',
        flagEmoji: '🇨🇭',
        currency: 'CHF',
        language: 'German',
        isPopular: false,
      },
    }),
    prisma.country.create({
      data: {
        name: 'Japan',
        code: 'JP',
        code3: 'JPN',
        region: 'Asia',
        flagEmoji: '🇯🇵',
        currency: 'JPY',
        language: 'Japanese',
        isPopular: false,
      },
    }),
  ]);

  console.log(`✅ Created ${countries.length} countries`);

  // ============================================
  // SEED UNIVERSITIES
  // ============================================
  console.log('🎓 Seeding universities...');

  const usa = countries.find((c) => c.code === 'US')!;
  const uk = countries.find((c) => c.code === 'GB')!;
  const canada = countries.find((c) => c.code === 'CA')!;
  const australia = countries.find((c) => c.code === 'AU')!;
  const germany = countries.find((c) => c.code === 'DE')!;

  const universities = await Promise.all([
    // USA Universities
    prisma.university.create({
      data: {
        name: 'Massachusetts Institute of Technology',
        shortName: 'MIT',
        countryId: usa.id,
        city: 'Cambridge',
        state: 'Massachusetts',
        website: 'https://www.mit.edu',
        ranking: 1,
        description: 'A private research university known for its innovation and excellence in STEM fields.',
        establishedYear: 1861,
        type: 'Private',
        studentCount: 11934,
        internationalStudentCount: 3594,
        acceptanceRate: 3.2,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'Stanford University',
        shortName: 'Stanford',
        countryId: usa.id,
        city: 'Stanford',
        state: 'California',
        website: 'https://www.stanford.edu',
        ranking: 2,
        description: 'A leading private research university located in Silicon Valley.',
        establishedYear: 1885,
        type: 'Private',
        studentCount: 17249,
        internationalStudentCount: 3879,
        acceptanceRate: 3.7,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'Harvard University',
        shortName: 'Harvard',
        countryId: usa.id,
        city: 'Cambridge',
        state: 'Massachusetts',
        website: 'https://www.harvard.edu',
        ranking: 3,
        description: 'The oldest institution of higher education in the United States.',
        establishedYear: 1636,
        type: 'Private',
        studentCount: 23000,
        internationalStudentCount: 5400,
        acceptanceRate: 3.4,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'University of California, Berkeley',
        shortName: 'UC Berkeley',
        countryId: usa.id,
        city: 'Berkeley',
        state: 'California',
        website: 'https://www.berkeley.edu',
        ranking: 10,
        description: 'A public research university and the flagship campus of the University of California system.',
        establishedYear: 1868,
        type: 'Public',
        studentCount: 45057,
        internationalStudentCount: 6500,
        acceptanceRate: 14.5,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'Carnegie Mellon University',
        shortName: 'CMU',
        countryId: usa.id,
        city: 'Pittsburgh',
        state: 'Pennsylvania',
        website: 'https://www.cmu.edu',
        ranking: 28,
        description: 'A private research university known for its programs in computer science, engineering, and business.',
        establishedYear: 1900,
        type: 'Private',
        studentCount: 15818,
        internationalStudentCount: 6200,
        acceptanceRate: 11.3,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'University of Michigan',
        shortName: 'UMich',
        countryId: usa.id,
        city: 'Ann Arbor',
        state: 'Michigan',
        website: 'https://umich.edu',
        ranking: 23,
        description: 'A public research university and one of the oldest universities in the United States.',
        establishedYear: 1817,
        type: 'Public',
        studentCount: 47907,
        internationalStudentCount: 7500,
        acceptanceRate: 17.7,
        isPartner: false,
      },
    }),
    prisma.university.create({
      data: {
        name: 'New York University',
        shortName: 'NYU',
        countryId: usa.id,
        city: 'New York',
        state: 'New York',
        website: 'https://www.nyu.edu',
        ranking: 39,
        description: 'A private research university located in the heart of New York City.',
        establishedYear: 1831,
        type: 'Private',
        studentCount: 59144,
        internationalStudentCount: 19000,
        acceptanceRate: 12.2,
        isPartner: true,
      },
    }),

    // UK Universities
    prisma.university.create({
      data: {
        name: 'University of Oxford',
        shortName: 'Oxford',
        countryId: uk.id,
        city: 'Oxford',
        website: 'https://www.ox.ac.uk',
        ranking: 4,
        description: 'The oldest university in the English-speaking world with a reputation for excellence.',
        establishedYear: 1096,
        type: 'Public',
        studentCount: 24645,
        internationalStudentCount: 9500,
        acceptanceRate: 17.5,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'University of Cambridge',
        shortName: 'Cambridge',
        countryId: uk.id,
        city: 'Cambridge',
        website: 'https://www.cam.ac.uk',
        ranking: 5,
        description: 'A prestigious collegiate research university with 800 years of history.',
        establishedYear: 1209,
        type: 'Public',
        studentCount: 24450,
        internationalStudentCount: 8900,
        acceptanceRate: 21.0,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'Imperial College London',
        shortName: 'Imperial',
        countryId: uk.id,
        city: 'London',
        website: 'https://www.imperial.ac.uk',
        ranking: 6,
        description: 'A science-based institution with an international reputation for excellence in teaching and research.',
        establishedYear: 1907,
        type: 'Public',
        studentCount: 20000,
        internationalStudentCount: 11000,
        acceptanceRate: 14.3,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'University College London',
        shortName: 'UCL',
        countryId: uk.id,
        city: 'London',
        website: 'https://www.ucl.ac.uk',
        ranking: 9,
        description: "London's leading multidisciplinary university with over 42,000 students.",
        establishedYear: 1826,
        type: 'Public',
        studentCount: 42000,
        internationalStudentCount: 20000,
        acceptanceRate: 48.0,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'London School of Economics',
        shortName: 'LSE',
        countryId: uk.id,
        city: 'London',
        website: 'https://www.lse.ac.uk',
        ranking: 45,
        description: 'A specialist university focused on social sciences with global impact.',
        establishedYear: 1895,
        type: 'Public',
        studentCount: 12330,
        internationalStudentCount: 8500,
        acceptanceRate: 8.9,
        isPartner: false,
      },
    }),

    // Canada Universities
    prisma.university.create({
      data: {
        name: 'University of Toronto',
        shortName: 'U of T',
        countryId: canada.id,
        city: 'Toronto',
        state: 'Ontario',
        website: 'https://www.utoronto.ca',
        ranking: 21,
        description: "Canada's top-ranked university with excellence across all disciplines.",
        establishedYear: 1827,
        type: 'Public',
        studentCount: 93000,
        internationalStudentCount: 25000,
        acceptanceRate: 43.0,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'University of British Columbia',
        shortName: 'UBC',
        countryId: canada.id,
        city: 'Vancouver',
        state: 'British Columbia',
        website: 'https://www.ubc.ca',
        ranking: 34,
        description: 'A global centre for research and teaching with two major campuses.',
        establishedYear: 1908,
        type: 'Public',
        studentCount: 71000,
        internationalStudentCount: 18000,
        acceptanceRate: 52.0,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'McGill University',
        shortName: 'McGill',
        countryId: canada.id,
        city: 'Montreal',
        state: 'Quebec',
        website: 'https://www.mcgill.ca',
        ranking: 31,
        description: 'One of Canada\'s most internationally diverse universities.',
        establishedYear: 1821,
        type: 'Public',
        studentCount: 40000,
        internationalStudentCount: 12000,
        acceptanceRate: 46.0,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'University of Waterloo',
        shortName: 'Waterloo',
        countryId: canada.id,
        city: 'Waterloo',
        state: 'Ontario',
        website: 'https://uwaterloo.ca',
        ranking: 154,
        description: 'Known for its co-op programs and strength in STEM fields.',
        establishedYear: 1957,
        type: 'Public',
        studentCount: 42000,
        internationalStudentCount: 8500,
        acceptanceRate: 53.0,
        isPartner: true,
      },
    }),

    // Australia Universities
    prisma.university.create({
      data: {
        name: 'University of Melbourne',
        shortName: 'UniMelb',
        countryId: australia.id,
        city: 'Melbourne',
        state: 'Victoria',
        website: 'https://www.unimelb.edu.au',
        ranking: 14,
        description: 'Australia\'s leading university with a strong international reputation.',
        establishedYear: 1853,
        type: 'Public',
        studentCount: 51000,
        internationalStudentCount: 20000,
        acceptanceRate: 70.0,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'Australian National University',
        shortName: 'ANU',
        countryId: australia.id,
        city: 'Canberra',
        state: 'Australian Capital Territory',
        website: 'https://www.anu.edu.au',
        ranking: 30,
        description: 'Australia\'s national university with world-leading research.',
        establishedYear: 1946,
        type: 'Public',
        studentCount: 25000,
        internationalStudentCount: 7500,
        acceptanceRate: 35.0,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'University of Sydney',
        shortName: 'USYD',
        countryId: australia.id,
        city: 'Sydney',
        state: 'New South Wales',
        website: 'https://www.sydney.edu.au',
        ranking: 19,
        description: 'One of Australia\'s oldest and most prestigious universities.',
        establishedYear: 1850,
        type: 'Public',
        studentCount: 73000,
        internationalStudentCount: 28000,
        acceptanceRate: 30.0,
        isPartner: true,
      },
    }),

    // Germany Universities
    prisma.university.create({
      data: {
        name: 'Technical University of Munich',
        shortName: 'TUM',
        countryId: germany.id,
        city: 'Munich',
        state: 'Bavaria',
        website: 'https://www.tum.de',
        ranking: 37,
        description: 'Germany\'s top technical university with excellence in engineering and sciences.',
        establishedYear: 1868,
        type: 'Public',
        studentCount: 45000,
        internationalStudentCount: 11000,
        acceptanceRate: 8.0,
        isPartner: true,
      },
    }),
    prisma.university.create({
      data: {
        name: 'Ludwig Maximilian University of Munich',
        shortName: 'LMU Munich',
        countryId: germany.id,
        city: 'Munich',
        state: 'Bavaria',
        website: 'https://www.lmu.de',
        ranking: 59,
        description: 'One of Europe\'s premier academic and research institutions.',
        establishedYear: 1472,
        type: 'Public',
        studentCount: 52000,
        internationalStudentCount: 8500,
        acceptanceRate: 10.0,
        isPartner: false,
      },
    }),
  ]);

  console.log(`✅ Created ${universities.length} universities`);

  // ============================================
  // SEED PROGRAMS (PHASE 2)
  // ============================================
  await seedPrograms();

  // ============================================
  // SEED COMPREHENSIVE UNIVERSITIES (100+ universities)
  // ============================================
  await seedComprehensiveUniversities();

  // ============================================
  // SEED COMPREHENSIVE PROGRAMS (500+ programs)
  // ============================================
  await seedComprehensivePrograms();

  // ============================================
  // SEED SCHOLARSHIPS (PHASE 4)
  // ============================================
  await seedScholarships();

  // ============================================
  // SEED MAJOR INTERNATIONAL SCHOLARSHIPS (10 major)
  // ============================================
  await seedMajorScholarships();

  // ============================================
  // SEED COMPREHENSIVE SCHOLARSHIPS (50+ major)
  // ============================================
  await seedComprehensiveScholarships();

  console.log('✅ Seed completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
