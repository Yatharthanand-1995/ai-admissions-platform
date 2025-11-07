# Testing Strategy

## Overview

A comprehensive testing strategy ensures the AI Admissions Platform is reliable, maintainable, and bug-free. This document outlines testing approaches, tools, and best practices.

## Testing Pyramid

```
           ╱╲
          ╱  ╲
         ╱ E2E ╲         5-10%  (Slow, Expensive)
        ╱────────╲
       ╱          ╲
      ╱Integration╲      20-30% (Medium Speed)
     ╱──────────────╲
    ╱                ╲
   ╱  Unit Tests      ╲   60-70% (Fast, Cheap)
  ╱────────────────────╲
```

---

## Test Coverage Goals

| Layer | Target Coverage | Priority |
|-------|----------------|----------|
| Unit Tests | 80%+ | Critical |
| Integration Tests | 60%+ | High |
| E2E Tests | Key user flows | High |

---

## 1. Unit Testing

### Backend (NestJS + Jest)

**What to Test:**
- Service methods
- Utility functions
- Data transformations
- Business logic

**Example:**

```typescript
// services/program.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ProgramService } from './program.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ProgramService', () => {
  let service: ProgramService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProgramService,
        {
          provide: PrismaService,
          useValue: {
            program: {
              findMany: jest.fn(),
              findUnique: jest.fn(),
              create: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<ProgramService>(ProgramService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('findAll', () => {
    it('should return an array of programs', async () => {
      const mockPrograms = [
        { id: '1', name: 'CS Program', universityId: 'uni-1' },
        { id: '2', name: 'MBA Program', universityId: 'uni-2' },
      ];

      jest.spyOn(prisma.program, 'findMany').mockResolvedValue(mockPrograms);

      const result = await service.findAll();

      expect(result).toEqual(mockPrograms);
      expect(prisma.program.findMany).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a program by id', async () => {
      const mockProgram = { id: '1', name: 'CS Program' };

      jest.spyOn(prisma.program, 'findUnique').mockResolvedValue(mockProgram);

      const result = await service.findOne('1');

      expect(result).toEqual(mockProgram);
      expect(prisma.program.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should throw NotFoundException when program not found', async () => {
      jest.spyOn(prisma.program, 'findUnique').mockResolvedValue(null);

      await expect(service.findOne('999')).rejects.toThrow(NotFoundException);
    });
  });
});
```

### Frontend (React + Jest + React Testing Library)

**What to Test:**
- Component rendering
- User interactions
- State changes
- Conditional rendering

**Example:**

```typescript
// components/ProgramCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { ProgramCard } from './ProgramCard';

describe('ProgramCard', () => {
  const mockProgram = {
    id: '1',
    name: 'Master of Computer Science',
    university: 'MIT',
    tuition: 50000,
    deadline: '2026-01-15',
  };

  it('renders program details', () => {
    render(<ProgramCard program={mockProgram} />);

    expect(screen.getByText('Master of Computer Science')).toBeInTheDocument();
    expect(screen.getByText('MIT')).toBeInTheDocument();
    expect(screen.getByText('$50,000')).toBeInTheDocument();
  });

  it('calls onSave when save button clicked', () => {
    const handleSave = jest.fn();

    render(<ProgramCard program={mockProgram} onSave={handleSave} />);

    const saveButton = screen.getByRole('button', { name: /save/i });
    fireEvent.click(saveButton);

    expect(handleSave).toHaveBeenCalledWith(mockProgram.id);
  });

  it('shows match score badge when provided', () => {
    render(<ProgramCard program={mockProgram} matchScore={85} />);

    expect(screen.getByText('85% Match')).toBeInTheDocument();
  });
});
```

---

## 2. Integration Testing

### Backend API Tests

**What to Test:**
- Complete request-response cycles
- Database interactions
- Authentication flows
- Error handling

**Example:**

```typescript
// test/programs.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Programs API (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prisma = app.get<PrismaService>(PrismaService);

    await app.init();
  });

  afterAll(async () => {
    await prisma.cleanDatabase(); // Custom cleanup method
    await app.close();
  });

  describe('GET /programs', () => {
    beforeEach(async () => {
      // Seed test data
      await prisma.program.createMany({
        data: [
          { name: 'CS Program', universityId: 'uni-1' },
          { name: 'MBA Program', universityId: 'uni-2' },
        ],
      });
    });

    it('should return all programs', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/programs')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
    });

    it('should filter programs by country', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/programs?country=USA')
        .expect(200);

      expect(response.body.data.every((p) => p.country === 'USA')).toBe(true);
    });

    it('should paginate results', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/programs?page=1&limit=1')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.meta.total).toBe(2);
    });
  });

  describe('POST /programs', () => {
    it('should create a program', async () => {
      const createDto = {
        name: 'New Program',
        universityId: 'uni-1',
        degreeLevel: 'masters',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/programs')
        .set('Authorization', `Bearer ${authToken}`) // From auth helper
        .send(createDto)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('New Program');

      // Verify in database
      const program = await prisma.program.findUnique({
        where: { id: response.body.data.id },
      });
      expect(program).toBeTruthy();
    });

    it('should return 401 without authentication', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/programs')
        .send({})
        .expect(401);
    });

    it('should return validation errors', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/programs')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: '' }) // Invalid
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });
});
```

---

## 3. End-to-End (E2E) Testing

### Using Playwright

**What to Test:**
- Critical user journeys
- Multi-page workflows
- Real browser interactions

**Example:**

```typescript
// e2e/user-journey.spec.ts
import { test, expect } from '@playwright/test';

test.describe('User Registration and Program Discovery', () => {
  test('complete user journey', async ({ page }) => {
    // Step 1: Register
    await page.goto('http://localhost:3000/register');

    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'SecurePass123!');
    await page.click('button:has-text("Register")');

    // Verify redirect to profile wizard
    await expect(page).toHaveURL(/.*profile/);

    // Step 2: Complete profile
    await page.fill('input[name="firstName"]', 'John');
    await page.fill('input[name="lastName"]', 'Doe');
    await page.selectOption('select[name="nationality"]', 'USA');
    await page.click('button:has-text("Next")');

    // Add education
    await page.fill('input[name="institution"]', 'MIT');
    await page.fill('input[name="gpa"]', '3.8');
    await page.click('button:has-text("Save")');

    // Step 3: Browse programs
    await page.goto('http://localhost:3000/programs');

    // Verify programs load
    await expect(page.locator('.program-card')).toHaveCount(20);

    // Step 4: Filter programs
    await page.selectOption('select[name="country"]', 'USA');
    await page.selectOption('select[name="degree"]', 'masters');

    // Verify filtered results
    await expect(page.locator('.program-card')).toHaveCount(10);

    // Step 5: Save a program
    await page.click('.program-card:first-child button:has-text("Save")');

    // Verify save success
    await expect(page.locator('.toast-success')).toBeVisible();

    // Step 6: View saved programs
    await page.goto('http://localhost:3000/dashboard');

    await expect(page.locator('.saved-program-card')).toHaveCount(1);
  });

  test('search programs', async ({ page }) => {
    await page.goto('http://localhost:3000/programs');

    await page.fill('input[placeholder="Search programs"]', 'computer science');
    await page.press('input[placeholder="Search programs"]', 'Enter');

    // Wait for search results
    await page.waitForSelector('.program-card');

    // Verify results contain search term
    const programNames = await page.locator('.program-card .program-name').allTextContents();
    expect(programNames.some((name) => name.toLowerCase().includes('computer'))).toBe(true);
  });
});
```

---

## 4. Test Data Management

### Database Seeding for Tests

```typescript
// test/helpers/seed.ts
export async function seedDatabase(prisma: PrismaService) {
  // Clean existing data
  await prisma.$executeRaw`TRUNCATE TABLE programs CASCADE`;

  // Seed countries
  await prisma.country.createMany({
    data: [
      { code: 'USA', name: 'United States' },
      { code: 'GBR', name: 'United Kingdom' },
    ],
  });

  // Seed universities
  const mit = await prisma.university.create({
    data: {
      name: 'MIT',
      countryCode: 'USA',
    },
  });

  // Seed programs
  await prisma.program.createMany({
    data: [
      {
        name: 'Master of Computer Science',
        universityId: mit.id,
        degreeLevel: 'masters',
      },
    ],
  });
}
```

### Factories for Test Data

```typescript
// test/factories/program.factory.ts
import { faker } from '@faker-js/faker';

export function createProgram(overrides = {}) {
  return {
    id: faker.string.uuid(),
    name: faker.lorem.words(3),
    universityId: faker.string.uuid(),
    degreeLevel: 'masters',
    tuition: faker.number.int({ min: 20000, max: 100000 }),
    ...overrides,
  };
}

// Usage
const program = createProgram({ name: 'CS Program' });
```

---

## 5. Mocking Strategies

### Mocking External Services

```typescript
// test/mocks/email.service.mock.ts
export const mockEmailService = {
  sendEmail: jest.fn().mockResolvedValue({ success: true }),
  sendBulkEmail: jest.fn().mockResolvedValue({ success: true }),
};

// In test
providers: [
  {
    provide: EmailService,
    useValue: mockEmailService,
  },
];
```

### Mocking Database

```typescript
// Use in-memory SQLite for tests
const prismaClient = new PrismaClient({
  datasources: {
    db: {
      url: 'file:./test.db',
    },
  },
});
```

---

## 6. Test Organization

### Folder Structure

```
backend/
├── src/
│   ├── modules/
│   │   ├── programs/
│   │   │   ├── programs.service.ts
│   │   │   ├── programs.service.spec.ts  ← Unit tests
│   │   │   ├── programs.controller.ts
│   │   │   └── programs.controller.spec.ts
├── test/
│   ├── e2e/
│   │   └── programs.e2e-spec.ts  ← Integration tests
│   ├── helpers/
│   ├── factories/
│   └── mocks/

frontend/
├── components/
│   ├── ProgramCard.tsx
│   └── ProgramCard.test.tsx  ← Unit tests
├── e2e/
│   └── user-journey.spec.ts  ← E2E tests
```

---

## 7. CI/CD Integration

### GitHub Actions Workflow

```yaml
# .github/workflows/test.yml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Run unit tests
        run: npm run test

      - name: Run integration tests
        run: npm run test:e2e

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
```

---

## 8. Test Coverage Reporting

```bash
# Generate coverage report
npm run test:cov

# View HTML report
open coverage/lcov-report/index.html
```

### Coverage Thresholds

```json
// package.json
{
  "jest": {
    "coverageThreshold": {
      "global": {
        "branches": 70,
        "functions": 80,
        "lines": 80,
        "statements": 80
      }
    }
  }
}
```

---

## 9. Testing Best Practices

### 1. AAA Pattern (Arrange, Act, Assert)

```typescript
it('should calculate total correctly', () => {
  // Arrange
  const items = [10, 20, 30];

  // Act
  const result = calculateTotal(items);

  // Assert
  expect(result).toBe(60);
});
```

### 2. Test One Thing at a Time

```typescript
// ❌ Bad - testing multiple things
it('should handle user registration', async () => {
  const user = await register();
  expect(user.id).toBeDefined();
  expect(user.email).toBe('test@test.com');
  expect(user.emailVerified).toBe(false);
  // Also checking email sending...
});

// ✅ Good - focused tests
it('should create user with valid data', async () => {
  const user = await register({ email: 'test@test.com' });
  expect(user.email).toBe('test@test.com');
});

it('should send verification email on registration', async () => {
  await register({ email: 'test@test.com' });
  expect(mockEmailService.sendEmail).toHaveBeenCalled();
});
```

### 3. Use Descriptive Test Names

```typescript
// ❌ Bad
it('works', () => {});

// ✅ Good
it('should return 404 when program not found', () => {});
```

### 4. Clean Up After Tests

```typescript
afterEach(async () => {
  await prisma.program.deleteMany();
  jest.clearAllMocks();
});
```

---

## 10. Performance Testing

```typescript
// Simple performance test
it('should fetch programs within 500ms', async () => {
  const start = Date.now();

  await request(app.getHttpServer())
    .get('/api/v1/programs')
    .expect(200);

  const duration = Date.now() - start;
  expect(duration).toBeLessThan(500);
});
```

---

## Testing Checklist

### Before Committing
- [ ] All tests pass
- [ ] New features have tests
- [ ] Coverage thresholds met
- [ ] No console.log left in code

### Before Deploying
- [ ] All E2E tests pass
- [ ] Integration tests pass
- [ ] Load testing performed (if applicable)
- [ ] Security tests pass

---

**Last Updated:** November 7, 2025
**Version:** 1.0
