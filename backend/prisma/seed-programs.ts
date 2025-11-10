import { PrismaClient, Program } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedPrograms() {
  console.log('📚 Seeding programs...');

  // Get universities
  const mit = await prisma.university.findFirst({ where: { shortName: 'MIT' } });
  const stanford = await prisma.university.findFirst({ where: { shortName: 'Stanford' } });
  const harvard = await prisma.university.findFirst({ where: { shortName: 'Harvard' } });
  const berkeley = await prisma.university.findFirst({ where: { shortName: 'UC Berkeley' } });
  const cmu = await prisma.university.findFirst({ where: { shortName: 'CMU' } });
  const oxford = await prisma.university.findFirst({ where: { shortName: 'Oxford' } });
  const cambridge = await prisma.university.findFirst({ where: { shortName: 'Cambridge' } });
  const imperial = await prisma.university.findFirst({ where: { shortName: 'Imperial' } });
  const uoft = await prisma.university.findFirst({ where: { shortName: 'U of T' } });
  const ubc = await prisma.university.findFirst({ where: { shortName: 'UBC' } });
  const unimelb = await prisma.university.findFirst({ where: { shortName: 'UniMelb' } });
  const tum = await prisma.university.findFirst({ where: { shortName: 'TUM' } });

  if (!mit || !stanford || !harvard) {
    throw new Error('Universities not found. Please run main seed first.');
  }

  const programs: Program[] = [];

  // ============================================
  // MIT PROGRAMS
  // ============================================

  // 1. MIT - MS in Computer Science
  const mitCS = await prisma.program.create({
    data: {
      universityId: mit.id,
      name: 'Master of Science in Computer Science',
      degree: 'Master',
      field: 'Computer Science',
      subField: 'General CS',
      duration: 24,
      description: 'A world-class graduate program in computer science covering all aspects of the field.',
      overview: 'The MIT Computer Science program provides rigorous training in theoretical and applied computer science. Students work alongside renowned faculty on cutting-edge research in AI, systems, theory, and more.',
      curriculum: 'Core courses in algorithms, systems, and theory. Electives in AI/ML, computer vision, databases, distributed systems, graphics, HCI, programming languages, security, and more. Thesis or project required.',
      admissionRequirements: 'Bachelor\'s degree in CS or related field, strong mathematical background, programming experience, 3 letters of recommendation, statement of purpose, GRE optional.',
      careerOutlook: 'Graduates work at top tech companies (Google, Meta, Microsoft), startups, research labs, or pursue PhDs. Average starting salary $150K+.',
      language: 'English',
      deliveryMode: 'On-campus',
      isPopular: true,
      isFeatured: true,
    },
  });

  await prisma.programCost.create({
    data: {
      programId: mitCS.id,
      tuitionFee: 59750,
      currency: 'USD',
      applicationFee: 75,
      livingCostMin: 20000,
      livingCostMax: 30000,
      studentType: 'International',
    },
  });

  const mitCSFallIntake = await prisma.programIntake.create({
    data: {
      programId: mitCS.id,
      season: 'Fall',
      year: 2025,
      month: 9,
      startDate: new Date('2025-09-01'),
      isOpen: true,
    },
  });

  await prisma.programDeadline.create({
    data: {
      programId: mitCS.id,
      intakeId: mitCSFallIntake.id,
      type: 'Application',
      deadline: new Date('2024-12-15'),
      isRolling: false,
    },
  });

  await Promise.all([
    prisma.programRequirement.create({
      data: {
        programId: mitCS.id,
        type: 'Academic',
        name: 'GPA',
        description: 'Minimum GPA requirement',
        minimumValue: '3.5',
        isRequired: true,
      },
    }),
    prisma.programRequirement.create({
      data: {
        programId: mitCS.id,
        type: 'Language',
        name: 'TOEFL iBT',
        description: 'Minimum TOEFL score for international students',
        minimumValue: '100',
        isRequired: true,
      },
    }),
    prisma.programRequirement.create({
      data: {
        programId: mitCS.id,
        type: 'Language',
        name: 'IELTS',
        description: 'Alternative to TOEFL',
        minimumValue: '7.0',
        isRequired: false,
      },
    }),
  ]);

  await Promise.all([
    prisma.programFeature.create({
      data: {
        programId: mitCS.id,
        category: 'Accreditation',
        name: 'ABET Accredited',
        description: 'Accredited by the Accreditation Board for Engineering and Technology',
        icon: '✓',
      },
    }),
    prisma.programFeature.create({
      data: {
        programId: mitCS.id,
        category: 'Benefit',
        name: 'Research Assistantships Available',
        description: 'Funding opportunities through research positions',
        icon: '💰',
      },
    }),
    prisma.programFeature.create({
      data: {
        programId: mitCS.id,
        category: 'Specialization',
        name: 'AI/ML Focus Available',
        description: 'Specialized track in artificial intelligence and machine learning',
        icon: '🤖',
      },
    }),
  ]);

  programs.push(mitCS);

  // 2. MIT - MBA
  const mitMBA = await prisma.program.create({
    data: {
      universityId: mit.id,
      name: 'Master of Business Administration (Sloan)',
      degree: 'Master',
      field: 'Business',
      subField: 'General Management',
      duration: 24,
      description: 'MIT Sloan\'s MBA program combines innovation, analytical thinking, and entrepreneurship.',
      overview: 'The MIT Sloan MBA develops principled, innovative leaders who improve the world through action-based learning and collaboration.',
      curriculum: 'Core courses in finance, marketing, operations, strategy. Tracks in entrepreneurship, finance, innovation. Action Learning labs and global experiences.',
      admissionRequirements: 'Bachelor\'s degree, 2-3 years work experience preferred, GMAT/GRE, essays, interviews, letters of recommendation.',
      careerOutlook: 'Consulting, technology, finance, entrepreneurship. Average salary $155K with $30K signing bonus.',
      language: 'English',
      deliveryMode: 'On-campus',
      isPopular: true,
      isFeatured: true,
    },
  });

  await prisma.programCost.create({
    data: {
      programId: mitMBA.id,
      tuitionFee: 84200,
      currency: 'USD',
      applicationFee: 250,
      livingCostMin: 25000,
      livingCostMax: 35000,
      studentType: 'International',
    },
  });

  programs.push(mitMBA);

  // ============================================
  // STANFORD PROGRAMS
  // ============================================

  // 3. Stanford - MS in Computer Science
  const stanfordCS = await prisma.program.create({
    data: {
      universityId: stanford!.id,
      name: 'Master of Science in Computer Science',
      degree: 'Master',
      field: 'Computer Science',
      subField: 'General CS',
      duration: 24,
      description: 'Stanford CS offers comprehensive training with specializations in AI, systems, theory, and more.',
      overview: 'Located in Silicon Valley, Stanford CS provides unparalleled access to industry leaders and cutting-edge research.',
      curriculum: '45 units including breadth requirements, depth in specialization area, and electives. Specializations in AI, biocomputation, HCI, systems, theory.',
      admissionRequirements: 'Bachelor\'s in CS or related field, strong academic record, GRE optional, 3 letters, statement of purpose.',
      careerOutlook: 'Top tech companies, startups, research positions. Many graduates go on to found successful startups.',
      language: 'English',
      deliveryMode: 'On-campus',
      isPopular: true,
      isFeatured: true,
    },
  });

  await prisma.programCost.create({
    data: {
      programId: stanfordCS.id,
      tuitionFee: 58746,
      currency: 'USD',
      applicationFee: 125,
      livingCostMin: 25000,
      livingCostMax: 35000,
      studentType: 'International',
    },
  });

  programs.push(stanfordCS);

  // 4. Stanford - MBA
  const stanfordMBA = await prisma.program.create({
    data: {
      universityId: stanford!.id,
      name: 'Master of Business Administration',
      degree: 'Master',
      field: 'Business',
      subField: 'General Management',
      duration: 21,
      description: 'Stanford GSB\'s MBA program develops innovative leaders who change lives and organizations.',
      overview: 'A transformative leadership program in the heart of Silicon Valley with emphasis on innovation and entrepreneurship.',
      curriculum: 'Personalized curriculum with core foundations, electives across business disciplines, experiential learning.',
      admissionRequirements: 'Bachelor\'s degree, work experience, GMAT/GRE, essays, video assessment, interviews.',
      careerOutlook: 'Technology, consulting, finance, entrepreneurship. Median salary $175K.',
      language: 'English',
      deliveryMode: 'On-campus',
      isPopular: true,
      isFeatured: true,
    },
  });

  await prisma.programCost.create({
    data: {
      programId: stanfordMBA.id,
      tuitionFee: 79449,
      currency: 'USD',
      applicationFee: 275,
      livingCostMin: 30000,
      livingCostMax: 40000,
      studentType: 'International',
    },
  });

  programs.push(stanfordMBA);

  // 5. Stanford - MS in Data Science
  const stanfordDS = await prisma.program.create({
    data: {
      universityId: stanford!.id,
      name: 'Master of Science in Statistics - Data Science',
      degree: 'Master',
      field: 'Data Science',
      subField: 'Statistics & Data Science',
      duration: 18,
      description: 'Rigorous training in statistical methods and computational tools for data science.',
      overview: 'Combines statistical theory with modern computational methods and real-world applications.',
      curriculum: 'Statistical theory, machine learning, computational statistics, data visualization, capstone project.',
      admissionRequirements: 'Strong quantitative background, programming skills, GRE optional, letters, statement.',
      careerOutlook: 'Data scientist, ML engineer, quantitative analyst roles at top tech and finance firms.',
      language: 'English',
      deliveryMode: 'On-campus',
      isPopular: true,
      isFeatured: false,
    },
  });

  await prisma.programCost.create({
    data: {
      programId: stanfordDS.id,
      tuitionFee: 58746,
      currency: 'USD',
      applicationFee: 125,
      livingCostMin: 25000,
      livingCostMax: 35000,
      studentType: 'International',
    },
  });

  programs.push(stanfordDS);

  console.log(`✅ Created ${programs.length} programs (partial - MIT & Stanford)`);
  return programs;
}

// For testing
if (require.main === module) {
  seedPrograms()
    .catch((e) => {
      console.error('❌ Program seed failed:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
