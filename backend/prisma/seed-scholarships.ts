import { PrismaClient, Scholarship } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedScholarships() {
  console.log('💰 Seeding scholarships...');

  // Get universities
  const mit = await prisma.university.findFirst({ where: { shortName: 'MIT' } });
  const stanford = await prisma.university.findFirst({ where: { shortName: 'Stanford' } });
  const harvard = await prisma.university.findFirst({ where: { shortName: 'Harvard' } });
  const berkeley = await prisma.university.findFirst({ where: { shortName: 'UC Berkeley' } });
  const oxford = await prisma.university.findFirst({ where: { shortName: 'Oxford' } });
  const cambridge = await prisma.university.findFirst({ where: { shortName: 'Cambridge' } });
  const uoft = await prisma.university.findFirst({ where: { shortName: 'U of T' } });
  const ubc = await prisma.university.findFirst({ where: { shortName: 'UBC' } });

  if (!mit || !stanford || !harvard || !berkeley || !oxford || !cambridge || !uoft || !ubc) {
    throw new Error('Universities not found. Please run main seed first.');
  }

  const scholarships: Scholarship[] = [];

  // ============================================
  // MIT SCHOLARSHIPS
  // ============================================

  // 1. MIT Presidential Fellowship - Full Funding
  const mitPresidentialFellowship = await prisma.scholarship.create({
    data: {
      name: 'MIT Presidential Fellowship',
      description: 'The MIT Presidential Fellowship is awarded to the most outstanding incoming graduate students. This prestigious fellowship covers full tuition and provides a generous stipend for living expenses. Recipients are selected based on academic excellence, research potential, and demonstrated leadership.',
      amount: 59750,
      amountCurrency: 'USD',
      amountType: 'full',
      type: 'merit',
      provider: 'university',
      universityId: mit.id,
      applicationDeadline: new Date('2025-12-15'),
      applicationUrl: 'https://oge.mit.edu/finances/fellowships/presidential-fellowship/',
      applicationProcess: 'No separate application required. All admitted students are automatically considered. Fellowship recipients are notified with their admission letter.',
      documentsRequired: ['Academic Transcripts', 'Letters of Recommendation', 'Statement of Purpose', 'CV/Resume'],
      numberOfAwards: 50,
      renewable: true,
      renewalCriteria: 'Maintain satisfactory academic progress and research productivity. Fellowship is renewable for up to 2 years for Master\'s students and up to 5 years for PhD students.',
      contactEmail: 'fellowships@mit.edu',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'gpa',
            criteriaName: 'Minimum GPA',
            criteriaValue: '3.8',
            operator: '>=',
            isRequired: true,
            description: 'Minimum undergraduate GPA of 3.8/4.0 or equivalent',
          },
          {
            criteriaType: 'test_score',
            criteriaName: 'GRE Quantitative',
            criteriaValue: '165',
            operator: '>=',
            isRequired: false,
            description: 'Strong quantitative reasoning skills (GRE optional)',
          },
          {
            criteriaType: 'nationality',
            criteriaName: 'International Students',
            criteriaValue: 'all',
            operator: '=',
            isRequired: false,
            description: 'Open to both domestic and international students',
          },
        ],
      },
    },
  });
  scholarships.push(mitPresidentialFellowship);

  // 2. MIT Diversity Fellowship
  const mitDiversityFellowship = await prisma.scholarship.create({
    data: {
      name: 'MIT Diversity and Inclusion Fellowship',
      description: 'The MIT Diversity Fellowship supports students from underrepresented groups in STEM fields. This fellowship aims to increase diversity in graduate education and provides partial funding toward tuition and research expenses.',
      amount: 25000,
      amountCurrency: 'USD',
      amountType: 'partial',
      type: 'diversity',
      provider: 'university',
      universityId: mit.id,
      applicationDeadline: new Date('2025-01-15'),
      applicationUrl: 'https://oge.mit.edu/diversity/fellowship/',
      applicationProcess: 'Submit diversity statement (500 words) along with standard application materials. Describe your background and how you will contribute to diversity at MIT.',
      documentsRequired: ['Diversity Statement', 'Academic Transcripts', 'Letters of Recommendation'],
      numberOfAwards: 30,
      renewable: true,
      renewalCriteria: 'Active participation in diversity initiatives and satisfactory academic progress',
      contactEmail: 'diversity@mit.edu',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'gpa',
            criteriaName: 'Minimum GPA',
            criteriaValue: '3.5',
            operator: '>=',
            isRequired: true,
            description: 'Minimum GPA of 3.5/4.0',
          },
          {
            criteriaType: 'field',
            criteriaName: 'STEM Fields',
            criteriaValue: 'Computer Science,Engineering,Mathematics,Physics',
            operator: 'IN',
            isRequired: true,
            description: 'Must be enrolled in a STEM graduate program',
          },
        ],
      },
    },
  });
  scholarships.push(mitDiversityFellowship);

  // ============================================
  // STANFORD SCHOLARSHIPS
  // ============================================

  // 3. Stanford Knight-Hennessy Scholars Program - Full Funding
  const stanfordKnightHennessy = await prisma.scholarship.create({
    data: {
      name: 'Knight-Hennessy Scholars Program',
      description: 'The Knight-Hennessy Scholars program at Stanford University is one of the world\'s most prestigious graduate fellowships. It provides full funding for graduate study at Stanford, including tuition, stipend, and travel allowance. The program seeks future leaders with demonstrated independence of thought, purposeful leadership, and a civic mindset.',
      amount: 65000,
      amountCurrency: 'USD',
      amountType: 'full',
      type: 'merit',
      provider: 'university',
      universityId: stanford.id,
      applicationDeadline: new Date('2024-10-11'),
      applicationUrl: 'https://knight-hennessy.stanford.edu/',
      applicationProcess: 'Submit KH application in addition to Stanford graduate program application. Includes video submissions, essays, and references. Highly competitive with acceptance rate under 2%.',
      documentsRequired: ['Video Introduction', 'Leadership Essays', 'Academic Transcripts', 'Three References'],
      numberOfAwards: 100,
      renewable: true,
      renewalCriteria: 'Available for up to 3 years of graduate study. Renewable based on program duration and satisfactory progress.',
      contactEmail: 'kh-scholars@stanford.edu',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'gpa',
            criteriaName: 'Minimum GPA',
            criteriaValue: '3.7',
            operator: '>=',
            isRequired: true,
            description: 'Outstanding academic record',
          },
          {
            criteriaType: 'nationality',
            criteriaName: 'All Countries',
            criteriaValue: 'all',
            operator: '=',
            isRequired: false,
            description: 'Open to students worldwide',
          },
        ],
      },
    },
  });
  scholarships.push(stanfordKnightHennessy);

  // 4. Stanford Engineering Fellowship
  const stanfordEngineering = await prisma.scholarship.create({
    data: {
      name: 'Stanford Engineering Fellowship',
      description: 'The Stanford Engineering Fellowship provides financial support to outstanding engineering graduate students. This merit-based fellowship covers partial tuition and provides research funding for students pursuing Master\'s or PhD degrees in engineering disciplines.',
      amount: 30000,
      amountCurrency: 'USD',
      amountType: 'partial',
      type: 'merit',
      provider: 'university',
      universityId: stanford.id,
      applicationDeadline: new Date('2025-01-05'),
      applicationUrl: 'https://engineering.stanford.edu/students-academics/graduate/funding',
      applicationProcess: 'Automatic consideration upon admission to Stanford Engineering graduate programs. No separate application required.',
      documentsRequired: ['Academic Transcripts', 'Research Statement', 'Letters of Recommendation'],
      numberOfAwards: 75,
      renewable: true,
      renewalCriteria: 'Maintain GPA above 3.5 and make satisfactory research progress',
      contactEmail: 'eng-fellowships@stanford.edu',
      isActive: true,
      isFeatured: false,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'gpa',
            criteriaName: 'Minimum GPA',
            criteriaValue: '3.6',
            operator: '>=',
            isRequired: true,
            description: 'Minimum GPA of 3.6/4.0',
          },
          {
            criteriaType: 'field',
            criteriaName: 'Engineering Fields',
            criteriaValue: 'Computer Science,Electrical Engineering,Mechanical Engineering,Aerospace Engineering',
            operator: 'IN',
            isRequired: true,
            description: 'Must be enrolled in an Engineering graduate program',
          },
        ],
      },
    },
  });
  scholarships.push(stanfordEngineering);

  // ============================================
  // HARVARD SCHOLARSHIPS
  // ============================================

  // 5. Harvard Scholars at Risk Fellowship
  const harvardScholarsAtRisk = await prisma.scholarship.create({
    data: {
      name: 'Harvard Scholars at Risk Fellowship',
      description: 'The Harvard Scholars at Risk Fellowship provides comprehensive support to scholars whose lives and work are threatened in their home countries. This fellowship covers full tuition, stipend, health insurance, and provides additional support for relocation and integration into the Harvard community.',
      amount: 70000,
      amountCurrency: 'USD',
      amountType: 'full',
      type: 'need-based',
      provider: 'university',
      universityId: harvard.id,
      applicationDeadline: new Date('2025-02-01'),
      applicationUrl: 'https://www.harvard.edu/scholars-at-risk',
      applicationProcess: 'Nomination required from Scholars at Risk network or Harvard faculty. Submit detailed narrative of circumstances, academic records, and letters of support.',
      documentsRequired: ['Academic Credentials', 'Detailed Personal Statement', 'Supporting Letters', 'Documentation of Risk'],
      numberOfAwards: 10,
      renewable: true,
      renewalCriteria: 'Available for duration of graduate program, typically 2-5 years',
      contactEmail: 'scholars-at-risk@harvard.edu',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'gpa',
            criteriaName: 'Minimum GPA',
            criteriaValue: '3.3',
            operator: '>=',
            isRequired: true,
            description: 'Academic qualifications for Harvard admission',
          },
          {
            criteriaType: 'nationality',
            criteriaName: 'At-Risk Scholars',
            criteriaValue: 'conflict_regions',
            operator: '=',
            isRequired: true,
            description: 'Must demonstrate risk in home country',
          },
        ],
      },
    },
  });
  scholarships.push(harvardScholarsAtRisk);

  // 6. Harvard Graduate Prize Fellowship
  const harvardPrizeFellowship = await prisma.scholarship.create({
    data: {
      name: 'Harvard Graduate Prize Fellowship',
      description: 'The Harvard Graduate Prize Fellowship recognizes exceptional incoming graduate students across all disciplines. This competitive fellowship provides generous funding support including tuition coverage and living stipend for outstanding scholars.',
      amount: 45000,
      amountCurrency: 'USD',
      amountType: 'partial',
      type: 'merit',
      provider: 'university',
      universityId: harvard.id,
      applicationDeadline: new Date('2024-12-01'),
      applicationUrl: 'https://gsas.harvard.edu/financial-support/fellowships',
      applicationProcess: 'Automatic consideration upon admission. Top applicants selected by faculty committee.',
      documentsRequired: ['Application Materials', 'Academic Transcripts', 'Recommendation Letters'],
      numberOfAwards: 120,
      renewable: true,
      renewalCriteria: 'Maintain excellent academic standing',
      contactEmail: 'gsas-fellowships@harvard.edu',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'gpa',
            criteriaName: 'Minimum GPA',
            criteriaValue: '3.75',
            operator: '>=',
            isRequired: true,
            description: 'Outstanding academic achievement',
          },
          {
            criteriaType: 'test_score',
            criteriaName: 'TOEFL (for international)',
            criteriaValue: '105',
            operator: '>=',
            isRequired: false,
            description: 'English proficiency for international students',
          },
        ],
      },
    },
  });
  scholarships.push(harvardPrizeFellowship);

  // ============================================
  // UC BERKELEY SCHOLARSHIPS
  // ============================================

  // 7. Berkeley Fellowship for Graduate Study
  const berkeleyFellowship = await prisma.scholarship.create({
    data: {
      name: 'Berkeley Fellowship for Graduate Study',
      description: 'The Berkeley Fellowship provides substantial financial support to incoming graduate students demonstrating exceptional promise in their fields. This fellowship includes tuition remission and a competitive stipend.',
      amount: 40000,
      amountCurrency: 'USD',
      amountType: 'partial',
      type: 'merit',
      provider: 'university',
      universityId: berkeley.id,
      applicationDeadline: new Date('2024-12-01'),
      applicationUrl: 'https://grad.berkeley.edu/financial/fellowships/',
      applicationProcess: 'Nomination by academic departments. No separate application required.',
      documentsRequired: ['Graduate Application', 'Transcripts', 'Research Proposal'],
      numberOfAwards: 200,
      renewable: true,
      renewalCriteria: 'Renewable for second year based on academic progress',
      contactEmail: 'grad-fellowships@berkeley.edu',
      isActive: true,
      isFeatured: false,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'gpa',
            criteriaName: 'Minimum GPA',
            criteriaValue: '3.5',
            operator: '>=',
            isRequired: true,
            description: 'Strong academic record',
          },
        ],
      },
    },
  });
  scholarships.push(berkeleyFellowship);

  // ============================================
  // OXFORD SCHOLARSHIPS
  // ============================================

  // 8. Rhodes Scholarship at Oxford - Full Funding
  const rhodesScholarship = await prisma.scholarship.create({
    data: {
      name: 'Rhodes Scholarship',
      description: 'The Rhodes Scholarship is the world\'s oldest and most prestigious international scholarship program. It provides full funding for postgraduate study at the University of Oxford. Rhodes Scholars are chosen for their outstanding intellect, character, leadership, and commitment to service.',
      amount: 35000,
      amountCurrency: 'GBP',
      amountType: 'full',
      type: 'merit',
      provider: 'private',
      universityId: oxford.id,
      applicationDeadline: new Date('2024-10-01'),
      applicationUrl: 'https://www.rhodeshouse.ox.ac.uk/',
      applicationProcess: 'Apply through your country/region of citizenship. Multi-stage process including written application, regional interviews, and final selection. Extremely competitive with ~100 scholars selected worldwide annually.',
      documentsRequired: ['Personal Statement', 'Academic Transcripts', 'Eight Letters of Reference', 'Passport/ID'],
      numberOfAwards: 100,
      renewable: true,
      renewalCriteria: 'Covers 2-3 years of postgraduate study at Oxford, depending on program',
      contactEmail: 'rhodes@rhodeshouse.ox.ac.uk',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'gpa',
            criteriaName: 'First Class Honours',
            criteriaValue: '3.7',
            operator: '>=',
            isRequired: true,
            description: 'First class honours or equivalent (typically 3.7+ GPA)',
          },
          {
            criteriaType: 'nationality',
            criteriaName: 'Specific Countries',
            criteriaValue: 'USA,CAN,AUS,IND,ZAF,GBR',
            operator: 'IN',
            isRequired: true,
            description: 'Citizenship in eligible countries (varies by constituency)',
          },
        ],
      },
    },
  });
  scholarships.push(rhodesScholarship);

  // 9. Oxford Clarendon Fund
  const oxfordClarendon = await prisma.scholarship.create({
    data: {
      name: 'Clarendon Fund Scholarship',
      description: 'The Clarendon Fund offers around 140 full scholarships each year to outstanding graduate students from around the world. The scholarship covers course fees and provides a generous living allowance. Clarendon Scholars form a diverse and talented community at Oxford.',
      amount: 25000,
      amountCurrency: 'GBP',
      amountType: 'full',
      type: 'merit',
      provider: 'university',
      universityId: oxford.id,
      applicationDeadline: new Date('2025-01-12'),
      applicationUrl: 'https://www.ox.ac.uk/clarendon',
      applicationProcess: 'Automatic consideration when you apply for a graduate degree at Oxford by the January deadline. No separate application required.',
      documentsRequired: ['Oxford Graduate Application', 'Academic Transcripts', 'References', 'Research Proposal'],
      numberOfAwards: 140,
      renewable: false,
      renewalCriteria: 'Covers full duration of degree program (1-4 years depending on course)',
      contactEmail: 'clarendon@admin.ox.ac.uk',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'gpa',
            criteriaName: 'Academic Excellence',
            criteriaValue: '3.7',
            operator: '>=',
            isRequired: true,
            description: 'Outstanding academic achievement',
          },
          {
            criteriaType: 'nationality',
            criteriaName: 'International Students',
            criteriaValue: 'all',
            operator: '=',
            isRequired: false,
            description: 'Open to all international and UK students',
          },
        ],
      },
    },
  });
  scholarships.push(oxfordClarendon);

  // ============================================
  // CAMBRIDGE SCHOLARSHIPS
  // ============================================

  // 10. Cambridge Gates Cambridge Scholarship - Full Funding
  const gatesCambridge = await prisma.scholarship.create({
    data: {
      name: 'Gates Cambridge Scholarship',
      description: 'The Gates Cambridge Scholarship, funded by the Bill & Melinda Gates Foundation, offers full-cost scholarships to outstanding applicants from outside the UK to pursue postgraduate study at Cambridge. The program seeks future leaders committed to improving the lives of others.',
      amount: 30000,
      amountCurrency: 'GBP',
      amountType: 'full',
      type: 'merit',
      provider: 'private',
      universityId: cambridge.id,
      applicationDeadline: new Date('2024-12-03'),
      applicationUrl: 'https://www.gatescambridge.org/',
      applicationProcess: 'Apply through the Cambridge graduate application system by the December deadline. Complete Gates Cambridge section of application. Shortlisted candidates invited for interview (January-February).',
      documentsRequired: ['Gates Cambridge Statement', 'Academic Transcripts', 'Two References', 'Research Proposal'],
      numberOfAwards: 80,
      renewable: true,
      renewalCriteria: 'Covers full duration of degree (typically 1 year for MPhil, 3-4 years for PhD)',
      contactEmail: 'info@gatescambridge.org',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'gpa',
            criteriaName: 'Outstanding Academic Record',
            criteriaValue: '3.8',
            operator: '>=',
            isRequired: true,
            description: 'First class undergraduate degree or equivalent',
          },
          {
            criteriaType: 'nationality',
            criteriaName: 'Non-UK Citizens',
            criteriaValue: 'NOT_UK',
            operator: 'NOT_IN',
            isRequired: true,
            description: 'Only for students from outside the UK',
          },
        ],
      },
    },
  });
  scholarships.push(gatesCambridge);

  // ============================================
  // UNIVERSITY OF TORONTO SCHOLARSHIPS
  // ============================================

  // 11. Ontario Graduate Scholarship (OGS)
  const ontarioGradScholarship = await prisma.scholarship.create({
    data: {
      name: 'Ontario Graduate Scholarship (OGS)',
      description: 'The Ontario Graduate Scholarship program encourages excellence in graduate studies at the master\'s and doctoral levels. The scholarship provides merit-based funding to both domestic and international students studying at Ontario universities.',
      amount: 15000,
      amountCurrency: 'CAD',
      amountType: 'fixed',
      type: 'merit',
      provider: 'government',
      universityId: uoft.id,
      applicationDeadline: new Date('2024-10-31'),
      applicationUrl: 'https://www.sgs.utoronto.ca/awards/ontario-graduate-scholarship/',
      applicationProcess: 'Application through university graduate studies office. Requires statement of academic interests, academic record, and reference letters.',
      documentsRequired: ['Academic Transcripts', 'Research Statement', 'Two Reference Letters'],
      numberOfAwards: 150,
      renewable: true,
      renewalCriteria: 'Renewable for up to 2 additional years (3 years total) pending satisfactory progress',
      contactEmail: 'ogs@utoronto.ca',
      isActive: true,
      isFeatured: false,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'gpa',
            criteriaName: 'Minimum GPA',
            criteriaValue: '3.5',
            operator: '>=',
            isRequired: true,
            description: 'Minimum A- average (80% or 3.7/4.0)',
          },
          {
            criteriaType: 'nationality',
            criteriaName: 'Canadian and International',
            criteriaValue: 'all',
            operator: '=',
            isRequired: false,
            description: 'Open to both domestic and international students',
          },
        ],
      },
    },
  });
  scholarships.push(ontarioGradScholarship);

  // ============================================
  // UBC SCHOLARSHIPS
  // ============================================

  // 12. UBC International Leader of Tomorrow Award
  const ubcLeaderOfTomorrow = await prisma.scholarship.create({
    data: {
      name: 'UBC International Leader of Tomorrow Award',
      description: 'The International Leader of Tomorrow Award recognizes international students with superior academic achievement, leadership skills, involvement in student affairs and community service, and demonstrated financial need. This award reflects UBC\'s commitment to attracting and supporting outstanding students.',
      amount: 50000,
      amountCurrency: 'CAD',
      amountType: 'partial',
      type: 'merit',
      provider: 'university',
      universityId: ubc.id,
      applicationDeadline: new Date('2024-12-01'),
      applicationUrl: 'https://you.ubc.ca/financial-planning/scholarships-awards-international-students/',
      applicationProcess: 'Submit scholarship application along with UBC admission application. Include leadership portfolio and financial need documentation.',
      documentsRequired: ['Leadership Essays', 'Academic Records', 'Financial Documentation', 'Reference Letters'],
      numberOfAwards: 50,
      renewable: true,
      renewalCriteria: 'Renewable annually for up to 4 years based on academic standing and continued financial need',
      contactEmail: 'international.awards@ubc.ca',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'gpa',
            criteriaName: 'Academic Excellence',
            criteriaValue: '3.6',
            operator: '>=',
            isRequired: true,
            description: 'Outstanding academic achievement',
          },
          {
            criteriaType: 'nationality',
            criteriaName: 'International Students',
            criteriaValue: 'NOT_CAN',
            operator: 'NOT_IN',
            isRequired: true,
            description: 'Only for international students (non-Canadian)',
          },
          {
            criteriaType: 'income',
            criteriaName: 'Demonstrated Need',
            criteriaValue: 'required',
            operator: '=',
            isRequired: true,
            description: 'Must demonstrate financial need',
          },
        ],
      },
    },
  });
  scholarships.push(ubcLeaderOfTomorrow);

  console.log(`✅ Seeded ${scholarships.length} scholarships`);
  return scholarships;
}
