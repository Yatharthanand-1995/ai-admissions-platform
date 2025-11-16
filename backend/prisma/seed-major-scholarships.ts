import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedMajorScholarships() {
  console.log('🌍 Seeding major international scholarships...');

  // Get countries for country-specific scholarships
  const countries = {
    germany: await prisma.country.findFirst({ where: { code: 'DE' } }),
    uk: await prisma.country.findFirst({ where: { code: 'GB' } }),
    usa: await prisma.country.findFirst({ where: { code: 'US' } }),
    canada: await prisma.country.findFirst({ where: { code: 'CA' } }),
    australia: await prisma.country.findFirst({ where: { code: 'AU' } }),
    france: await prisma.country.findFirst({ where: { code: 'FR' } }),
    netherlands: await prisma.country.findFirst({ where: { code: 'NL' } }),
    sweden: await prisma.country.findFirst({ where: { code: 'SE' } }),
  };

  const scholarships: any[] = [];

  // ============================================
  // ERASMUS MUNDUS JOINT MASTERS
  // ============================================

  const erasmusMundus = await prisma.scholarship.create({
    data: {
      name: 'Erasmus Mundus Joint Masters Degree (EMJMD)',
      description: 'Erasmus Mundus Joint Master Degrees are prestigious, integrated international study programmes. Students must study in at least 2 different countries and upon completion receive a joint, double or multiple degree. The scholarship covers tuition fees, travel costs, installation costs, and a monthly allowance of €1,400.',
      amount: 42000,
      amountCurrency: 'EUR',
      amountType: 'full',
      type: 'merit',
      provider: 'government',
      applicationDeadline: new Date('2025-01-15'),
      applicationUrl: 'https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en',
      applicationProcess: 'Apply directly to the Erasmus Mundus Joint Master programme of your choice. Each programme has its own selection process and deadlines. Scholarships are awarded based on academic excellence and the potential contribution to the programme.',
      documentsRequired: [
        'Bachelor\'s degree or equivalent',
        'Academic Transcripts',
        'CV/Resume',
        'Motivation Letter',
        'Letters of Recommendation (2-3)',
        'Language proficiency proof (English or programme language)',
        'Passport copy',
      ],
      numberOfAwards: 4500,
      renewable: false,
      renewalCriteria: 'Scholarship covers the entire duration of the master\'s programme (1-2 years)',
      contactEmail: 'eacea-scholarships@ec.europa.eu',
      notes: 'Over 150 different programmes available across various fields. Students study in at least 2 EU countries. Non-EU students receive priority but EU students can also apply.',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'degree',
            criteriaName: 'Bachelor\'s Degree',
            operator: '=',
            isRequired: true,
            description: 'Hold a bachelor\'s degree or equivalent qualification',
          },
          {
            criteriaType: 'gpa',
            criteriaName: 'GPA',
            criteriaValue: '3.0',
            operator: '>=',
            isRequired: true,
            description: 'Minimum GPA of 3.0/4.0 or equivalent',
          },
        ],
      },
    },
  });

  // ============================================
  // CHEVENING SCHOLARSHIPS (UK)
  // ============================================

  const chevening = await prisma.scholarship.create({
    data: {
      name: 'Chevening Scholarships',
      description: 'Chevening Scholarships are the UK government\'s global scholarship programme funded by the Foreign, Commonwealth and Development Office (FCDO). The scholarship covers university tuition fees, a monthly stipend, travel costs to and from the UK, an arrival allowance, a homeward departure allowance, the cost of one visa application, and a travel grant to attend Chevening events in the UK.',
      amount: 35000,
      amountCurrency: 'GBP',
      amountType: 'full',
      type: 'merit',
      provider: 'government',
      countryId: countries.uk?.id,
      applicationDeadline: new Date('2024-11-05'),
      applicationUrl: 'https://www.chevening.org/apply/',
      applicationProcess: 'Submit online application including personal information, education, work experience, and four essays. Shortlisted candidates are invited for interviews at British embassies/high commissions. Final selection is made by Chevening Secretariat.',
      documentsRequired: [
        'Bachelor\'s degree (minimum)',
        'Academic Transcripts',
        'Two references',
        'Valid passport',
        'Unconditional offers from 3 different eligible UK universities',
        'English language proficiency (if required)',
      ],
      numberOfAwards: 1500,
      renewable: false,
      renewalCriteria: 'One-year master\'s degree programme',
      contactEmail: 'applications@chevening.org',
      notes: 'Available to citizens of over 160 countries. Must have at least 2 years of work experience. Must return to your country of citizenship for a minimum of 2 years after scholarship ends.',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'work_experience',
            criteriaName: 'Work Experience',
            criteriaValue: '2',
            operator: '>=',
            isRequired: true,
            description: 'Minimum of 2 years (2,800 hours) of work experience',
          },
          {
            criteriaType: 'degree',
            criteriaName: 'Bachelor\'s Degree',
            operator: '=',
            isRequired: true,
            description: 'Undergraduate degree that enables entry to postgraduate programme',
          },
          {
            criteriaType: 'nationality',
            criteriaName: 'Eligible Country',
            operator: 'NOT_IN',
            criteriaValue: 'UK,USA',
            isRequired: true,
            description: 'Must be citizen of Chevening-eligible country',
          },
        ],
      },
    },
  });

  // ============================================
  // DAAD SCHOLARSHIPS (GERMANY)
  // ============================================

  const daad = await prisma.scholarship.create({
    data: {
      name: 'DAAD Scholarships for Development-Related Postgraduate Courses',
      description: 'The German Academic Exchange Service (DAAD) offers scholarships for development-related postgraduate courses. The scholarship includes monthly payments of €934 for graduates or €1,300 for doctoral candidates, payments towards health, accident and personal liability insurance, and travel allowance. Some courses may include a German language course.',
      amount: 11208,
      amountCurrency: 'EUR',
      amountType: 'partial',
      type: 'need-based',
      provider: 'government',
      countryId: countries.germany?.id,
      applicationDeadline: new Date('2024-09-30'),
      applicationUrl: 'https://www.daad.de/en/study-and-research-in-germany/scholarships/',
      applicationProcess: 'Apply online through the DAAD portal. Submit required documents including motivation letter, recommendation letters, and proof of language proficiency. Selection is based on academic performance, motivation, and development relevance.',
      documentsRequired: [
        'Bachelor\'s degree (minimum)',
        'Academic Transcripts with grades',
        'Proof of at least 2 years of professional experience',
        'Letter of motivation',
        'Recommendation letters (2)',
        'German or English language certificate',
        'Proof of employment',
      ],
      numberOfAwards: 200,
      renewable: true,
      renewalCriteria: 'Subject to satisfactory academic progress. Maximum duration: 12-42 months depending on course',
      contactEmail: 'postgrad@daad.de',
      notes: 'Primarily for candidates from developing countries. Must return to home country after studies for at least 3 years.',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'work_experience',
            criteriaName: 'Professional Experience',
            criteriaValue: '2',
            operator: '>=',
            isRequired: true,
            description: 'At least 2 years of professional experience',
          },
          {
            criteriaType: 'degree',
            criteriaName: 'Bachelor\'s Degree',
            operator: '=',
            isRequired: true,
            description: 'Bachelor\'s degree above average (at least upper second class)',
          },
        ],
      },
    },
  });

  // ============================================
  // FULBRIGHT FOREIGN STUDENT PROGRAM (USA)
  // ============================================

  const fulbright = await prisma.scholarship.create({
    data: {
      name: 'Fulbright Foreign Student Program',
      description: 'The Fulbright Foreign Student Program enables graduate students, young professionals and artists from abroad to study and conduct research in the United States. The program covers tuition, airfare, a living stipend, and health insurance. Over 4,000 foreign students receive Fulbright scholarships each year.',
      amount: 40000,
      amountCurrency: 'USD',
      amountType: 'full',
      type: 'merit',
      provider: 'government',
      countryId: countries.usa?.id,
      applicationDeadline: new Date('2024-10-13'),
      applicationUrl: 'https://foreign.fulbrightonline.org/',
      applicationProcess: 'Apply through your home country Fulbright Commission or U.S. Embassy. Application includes academic records, language scores, three recommendation letters, and project statement. Country-specific deadlines and requirements vary.',
      documentsRequired: [
        'Bachelor\'s degree or equivalent',
        'Academic Transcripts',
        'Letters of Recommendation (3)',
        'Statement of Purpose',
        'English language proficiency (TOEFL/IELTS)',
        'GRE scores (if required by university)',
        'CV/Resume',
        'Study/Research Proposal',
      ],
      numberOfAwards: 4000,
      renewable: false,
      renewalCriteria: 'Covers one academic year (some programmes may be extended to 2 years)',
      contactEmail: 'fulbright@state.gov',
      notes: 'Available to citizens of over 155 countries. Must return to home country for at least 2 years after completion. Cannot apply if you are already in the U.S.',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'degree',
            criteriaName: 'Bachelor\'s Degree',
            operator: '=',
            isRequired: true,
            description: 'Bachelor\'s degree or equivalent',
          },
          {
            criteriaType: 'language',
            criteriaName: 'English Proficiency',
            operator: '>=',
            isRequired: true,
            description: 'Sufficient English proficiency (TOEFL/IELTS required)',
          },
        ],
      },
    },
  });

  // ============================================
  // COMMONWEALTH SCHOLARSHIPS (UK)
  // ============================================

  const commonwealth = await prisma.scholarship.create({
    data: {
      name: 'Commonwealth Scholarships and Fellowships',
      description: 'Commonwealth Scholarships are for students from low and middle income Commonwealth countries to pursue Master\'s and PhD degrees in the UK. The scholarship covers approved airfare from home country to the UK and return, tuition and examination fees, stipend of £1,347 per month, thesis grant (if applicable), and arrival allowance of £1,084.',
      amount: 32000,
      amountCurrency: 'GBP',
      amountType: 'full',
      type: 'need-based',
      provider: 'government',
      countryId: countries.uk?.id,
      applicationDeadline: new Date('2024-12-17'),
      applicationUrl: 'https://cscuk.fcdo.gov.uk/apply/',
      applicationProcess: 'Apply through nominating agencies in your home country or directly to CSC. Complete online application and provide supporting documents. Interviews may be conducted.',
      documentsRequired: [
        'Bachelor\'s degree (first class or upper second class)',
        'Academic Transcripts',
        'References (2)',
        'Development Impact statement',
        'Supporting statement',
        'Passport/ID',
      ],
      numberOfAwards: 800,
      renewable: false,
      renewalCriteria: 'Master\'s: up to 12 months, PhD: up to 36 months',
      contactEmail: 'applications@cscuk.org.uk',
      notes: 'For citizens of low and middle income Commonwealth countries. Must be unable to afford to study in the UK without this scholarship.',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'nationality',
            criteriaName: 'Commonwealth Country',
            operator: 'IN',
            isRequired: true,
            description: 'Citizen of eligible Commonwealth country',
          },
          {
            criteriaType: 'gpa',
            criteriaName: 'Academic Merit',
            criteriaValue: '3.5',
            operator: '>=',
            isRequired: true,
            description: 'Upper second class honours (2:1) or equivalent',
          },
        ],
      },
    },
  });

  // ============================================
  // SWEDISH INSTITUTE SCHOLARSHIPS (SWEDEN)
  // ============================================

  const swedishInstitute = await prisma.scholarship.create({
    data: {
      name: 'Swedish Institute Scholarships for Global Professionals (SISGP)',
      description: 'The Swedish Institute Study Scholarships offer a unique opportunity for future leaders to develop professionally and academically, to experience Swedish society and culture, and to build a long-lasting relationship with Sweden and each other. The scholarship covers tuition fees, living costs (SEK 12,000/month), travel grant, and insurance.',
      amount: 20000,
      amountCurrency: 'EUR',
      amountType: 'full',
      type: 'merit',
      provider: 'government',
      countryId: countries.sweden?.id,
      applicationDeadline: new Date('2025-02-20'),
      applicationUrl: 'https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/',
      applicationProcess: 'Apply through the Swedish Institute online application portal. Must first apply to one of the eligible master\'s programmes. Selection based on leadership experience, academic excellence, and relevance of chosen programme.',
      documentsRequired: [
        'Bachelor\'s degree',
        'Academic Transcripts',
        'CV/Resume',
        'Motivation letter',
        'Letters of Recommendation (2)',
        'Proof of work experience (minimum 3,000 hours)',
        'Passport copy',
        'English proficiency test results',
      ],
      numberOfAwards: 350,
      renewable: true,
      renewalCriteria: 'Covers 1-2 years depending on programme. Renewable with satisfactory progress.',
      contactEmail: 'scholarships@si.se',
      notes: 'For citizens of eligible countries outside the EU/EEA and Switzerland. Minimum 3,000 hours of work experience required. Priority regions: Africa, Asia, Latin America, and Eastern Europe.',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'work_experience',
            criteriaName: 'Work Experience',
            criteriaValue: '3000',
            operator: '>=',
            isRequired: true,
            description: 'Minimum 3,000 hours of full-time work experience',
          },
          {
            criteriaType: 'nationality',
            criteriaName: 'Eligible Country',
            operator: 'NOT_IN',
            criteriaValue: 'EU,EEA,Switzerland',
            isRequired: true,
            description: 'Must be from eligible non-EU/EEA country',
          },
        ],
      },
    },
  });

  // ============================================
  // AUSTRALIA AWARDS SCHOLARSHIPS
  // ============================================

  const australiaAwards = await prisma.scholarship.create({
    data: {
      name: 'Australia Awards Scholarships',
      description: 'Australia Awards Scholarships are prestigious international awards that provide opportunities for people from developing countries to undertake full-time undergraduate or postgraduate study at participating Australian universities. The scholarship covers full tuition fees, return air travel, establishment allowance, monthly stipend, health cover, and pre-course English training if required.',
      amount: 45000,
      amountCurrency: 'AUD',
      amountType: 'full',
      type: 'need-based',
      provider: 'government',
      countryId: countries.australia?.id,
      applicationDeadline: new Date('2025-04-30'),
      applicationUrl: 'https://www.dfat.gov.au/people-to-people/australia-awards',
      applicationProcess: 'Apply online through the Australia Awards Management Information System (AAMIS). Country-specific applications are managed by Australian embassies. Selection based on academic merit, development outcomes, and leadership potential.',
      documentsRequired: [
        'Academic Transcripts and Certificates',
        'Proof of citizenship',
        'Employment references',
        'Statement of purpose',
        'Development impact statement',
        'English language test results (IELTS/TOEFL/PTE)',
        'Medical examination results',
      ],
      numberOfAwards: 3000,
      renewable: false,
      renewalCriteria: 'Duration of the study program (2-4 years depending on course level)',
      contactEmail: 'info@australiaawards.gov.au',
      notes: 'Available to citizens of participating countries in Indo-Pacific region. Must return to home country for at least 2 years after completion. Priority given to women, people with disability, and applicants from rural areas.',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'nationality',
            criteriaName: 'Eligible Country',
            operator: 'IN',
            isRequired: true,
            description: 'Citizen of eligible Indo-Pacific country',
          },
          {
            criteriaType: 'age',
            criteriaName: 'Age Limit',
            criteriaValue: '18',
            operator: '>=',
            isRequired: true,
            description: 'Must be at least 18 years old',
          },
        ],
      },
    },
  });

  // ============================================
  // EIFFEL EXCELLENCE SCHOLARSHIP (FRANCE)
  // ============================================

  const eiffel = await prisma.scholarship.create({
    data: {
      name: 'Eiffel Excellence Scholarship Programme',
      description: 'The Eiffel Excellence Scholarship Programme was established by the French Ministry for Europe and Foreign Affairs to attract top international students to French institutions of higher education. The scholarship provides a monthly allowance of €1,181 for master\'s students and €1,700 for PhD students, covers social security, cultural activities, and travel costs (to a certain limit).',
      amount: 14172,
      amountCurrency: 'EUR',
      amountType: 'partial',
      type: 'merit',
      provider: 'government',
      countryId: countries.france?.id,
      applicationDeadline: new Date('2025-01-08'),
      applicationUrl: 'https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence',
      applicationProcess: 'French higher education institutions nominate candidates. Students cannot apply directly. Contact your chosen French institution for their internal selection process. Institutions submit applications to Campus France.',
      documentsRequired: [
        'Application form completed by institution',
        'Academic Transcripts',
        'CV/Resume',
        'Proof of previous degrees',
        'Language proficiency (French or English)',
        'Letter of motivation',
      ],
      numberOfAwards: 400,
      renewable: true,
      renewalCriteria: 'Master\'s: up to 12 months (24 months for engineering), PhD: up to 10 months',
      contactEmail: 'eiffel@campusfrance.org',
      notes: 'Only for Master\'s and PhD programmes. Priority fields: law, economics, management, engineering, science, political science. Age limit: 30 for Master\'s, 35 for PhD.',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'age',
            criteriaName: 'Age Limit',
            criteriaValue: '30',
            operator: '<=',
            isRequired: true,
            description: 'Maximum 30 years old for Master\'s, 35 for PhD',
          },
          {
            criteriaType: 'nationality',
            criteriaName: 'Non-French',
            operator: 'NOT_IN',
            criteriaValue: 'France',
            isRequired: true,
            description: 'Must not hold French nationality',
          },
        ],
      },
    },
  });

  // ============================================
  // ORANGE TULIP SCHOLARSHIP (NETHERLANDS)
  // ============================================

  const orangeTulip = await prisma.scholarship.create({
    data: {
      name: 'Orange Tulip Scholarship Programme',
      description: 'The Orange Tulip Scholarship Programme offers international students the opportunity to get financial support for their studies at one of the participating Dutch higher education institutions. Scholarships vary per institution but typically cover tuition fees partially or fully, and may include living expenses.',
      amount: 12000,
      amountCurrency: 'EUR',
      amountType: 'partial',
      type: 'merit',
      provider: 'university',
      countryId: countries.netherlands?.id,
      applicationDeadline: new Date('2025-04-01'),
      applicationUrl: 'https://www.studyinholland.nl/finances/orange-tulip-scholarship',
      applicationProcess: 'Apply through the Orange Tulip Scholarship platform. Different deadlines and requirements per country and institution. Selection based on academic excellence, motivation, and relevance to home country development.',
      documentsRequired: [
        'Bachelor\'s degree or equivalent',
        'Academic Transcripts',
        'CV/Resume',
        'Motivation letter',
        'Letters of Recommendation',
        'English proficiency test',
        'Proof of admission to Dutch institution',
      ],
      numberOfAwards: 300,
      renewable: false,
      renewalCriteria: 'One academic year (some scholarships cover full programme duration)',
      contactEmail: 'ots@nesooffice.org',
      notes: 'Available in various countries including Brazil, China, India, Indonesia, Mexico, Russia, South Korea, Thailand, and Vietnam. Each country has specific requirements and deadlines.',
      isActive: true,
      isFeatured: false,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'nationality',
            criteriaName: 'Specific Countries',
            operator: 'IN',
            isRequired: true,
            description: 'Must be from participating OTS country',
          },
          {
            criteriaType: 'degree',
            criteriaName: 'Bachelor\'s Degree',
            operator: '=',
            isRequired: true,
            description: 'Hold bachelor\'s degree with good academic record',
          },
        ],
      },
    },
  });

  // ============================================
  // VANIER CANADA GRADUATE SCHOLARSHIPS
  // ============================================

  const vanier = await prisma.scholarship.create({
    data: {
      name: 'Vanier Canada Graduate Scholarships (Vanier CGS)',
      description: 'The Vanier Canada Graduate Scholarships program aims to attract and retain world-class doctoral students and to establish Canada as a global center of excellence in research and higher learning. The scholarship is valued at CAD $50,000 per year for three years during doctoral studies.',
      amount: 150000,
      amountCurrency: 'CAD',
      amountType: 'fixed',
      type: 'merit',
      provider: 'government',
      countryId: countries.canada?.id,
      applicationDeadline: new Date('2024-11-01'),
      applicationUrl: 'https://vanier.gc.ca/en/home-accueil.html',
      applicationProcess: 'Nominated by Canadian universities only. Students must apply to the university\'s internal competition. Each university has a limited number of nominations. Selection based on academic excellence, research potential, and leadership.',
      documentsRequired: [
        'Proof of Canadian citizenship or permanent residency (or international student status)',
        'Transcripts from all post-secondary institutions',
        'Research proposal',
        'Leadership statement',
        'Letters of Reference (3)',
        'CV/Resume',
        'List of contributions to research',
      ],
      numberOfAwards: 167,
      renewable: true,
      renewalCriteria: 'Up to 3 years (non-renewable after 3 years)',
      contactEmail: 'vanier@nserc-crsng.gc.ca',
      notes: 'Open to both Canadian and international students. Must be nominated by only one Canadian university. Cannot hold this scholarship concurrently with other major scholarships.',
      isActive: true,
      isFeatured: true,
      eligibilityCriteria: {
        create: [
          {
            criteriaType: 'degree',
            criteriaName: 'PhD Programme',
            operator: '=',
            isRequired: true,
            description: 'Must be pursuing or intending to pursue doctoral studies',
          },
          {
            criteriaType: 'gpa',
            criteriaName: 'Academic Excellence',
            criteriaValue: '3.7',
            operator: '>=',
            isRequired: true,
            description: 'First-class average in each of last two years of study',
          },
        ],
      },
    },
  });

  scholarships.push(
    erasmusMundus,
    chevening,
    daad,
    fulbright,
    commonwealth,
    swedishInstitute,
    australiaAwards,
    eiffel,
    orangeTulip,
    vanier
  );

  console.log(`✅ Created ${scholarships.length} major international scholarships`);

  return scholarships;
}
