# Development Workflow

## Overview

This document outlines the development workflow, git branching strategy, code review process, and deployment procedures for the AI Admissions Platform.

---

## Git Workflow

### Branching Strategy (GitHub Flow)

```
main ─────●─────●─────●─────●─────
           ╲     ╲     ╲
            ╲     ╲     ╲
feature/1 ───●───●╱      ╲
                          ╲
feature/2 ─────────●───●───╲
                             ╲
bugfix/3 ─────────────────────●──╱
```

### Branch Types

1. **`main`** - Production-ready code
   - Always deployable
   - Protected branch
   - Requires PR reviews

2. **`feature/*`** - New features
   - `feature/user-authentication`
   - `feature/program-search`
   - `feature/task-id-description`

3. **`bugfix/*`** - Bug fixes
   - `bugfix/login-redirect`
   - `bugfix/issue-123`

4. **`hotfix/*`** - Urgent production fixes
   - `hotfix/critical-security-patch`

5. **`refactor/*`** - Code refactoring
   - `refactor/api-client`

6. **`docs/*`** - Documentation updates
   - `docs/api-documentation`

### Branch Naming Convention

```
{type}/{task-id}-{short-description}

Examples:
- feature/1.2.3-jwt-authentication
- bugfix/2.1.5-program-filter
- hotfix/security-patch
```

---

## Development Workflow

### 1. Starting a New Feature

```bash
# 1. Ensure main is up to date
git checkout main
git pull origin main

# 2. Create feature branch
git checkout -b feature/1.2.3-jwt-authentication

# 3. Make changes and commit frequently
git add .
git commit -m "feat: implement JWT token generation"

# 4. Push to remote
git push origin feature/1.2.3-jwt-authentication

# 5. Create Pull Request on GitHub
```

### 2. Daily Development

```bash
# Pull latest changes from main regularly
git checkout main
git pull origin main

# Rebase feature branch to stay updated
git checkout feature/1.2.3-jwt-authentication
git rebase main

# If conflicts occur, resolve and continue
git add .
git rebase --continue
```

### 3. Before Pushing

```bash
# Run tests
npm run test
npm run lint

# Fix linting issues
npm run lint:fix

# Check TypeScript errors
npm run typecheck

# Verify build succeeds
npm run build
```

---

## Commit Message Convention

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

| Type | Description | Example |
|------|-------------|---------|
| `feat` | New feature | `feat(auth): add JWT authentication` |
| `fix` | Bug fix | `fix(programs): correct filter logic` |
| `docs` | Documentation | `docs(api): update authentication docs` |
| `style` | Code formatting | `style: format with prettier` |
| `refactor` | Code refactoring | `refactor(services): extract common logic` |
| `test` | Adding tests | `test(programs): add unit tests` |
| `chore` | Build/tooling | `chore: update dependencies` |
| `perf` | Performance improvement | `perf(search): optimize query` |

### Examples

```bash
# Simple commit
git commit -m "feat: add program search functionality"

# With scope
git commit -m "fix(auth): resolve token expiration issue"

# With body
git commit -m "feat(recommendations): implement scoring algorithm

- Add multi-factor scoring
- Include eligibility checks
- Cache results for 1 hour

Closes #123"

# Breaking change
git commit -m "feat!: change API response format

BREAKING CHANGE: API now returns data in { success, data } format"
```

---

## Pull Request Process

### 1. Creating a Pull Request

**PR Title Format:**
```
[Task ID] Short description

Examples:
- [1.2.3] Implement JWT authentication
- [2.1.5] Fix program filter bug
```

**PR Description Template:**

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Tasks
- Closes #123
- Related to #456

## Changes Made
- Added JWT authentication
- Created login/register endpoints
- Added unit tests

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Screenshots (if applicable)
[Add screenshots]

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-reviewed code
- [ ] Added/updated tests
- [ ] Updated documentation
- [ ] No console.log statements
- [ ] All tests passing
```

### 2. Code Review Guidelines

**For Reviewers:**

- Review within 24 hours
- Be constructive and respectful
- Check for:
  - [ ] Functionality works as intended
  - [ ] Tests are comprehensive
  - [ ] No security vulnerabilities
  - [ ] Performance considerations
  - [ ] Code readability
  - [ ] Follows project conventions

**Review Comments:**

```
✅ Approve: "LGTM! Great work on the error handling."

💬 Comment: "Consider extracting this logic into a separate function for reusability."

❌ Request Changes: "This introduces a security vulnerability. Please use parameterized queries."
```

**For Authors:**

- Respond to all comments
- Make requested changes
- Mark conversations as resolved
- Request re-review after changes

### 3. Merging

```bash
# Option 1: Squash and Merge (Recommended)
# - Keeps main branch clean
# - Single commit per feature

# Option 2: Rebase and Merge
# - Preserves commit history
# - Linear history

# After merge
git checkout main
git pull origin main
git branch -d feature/1.2.3-jwt-authentication
```

---

## Code Style Guidelines

### TypeScript/JavaScript

```typescript
// ✅ Good
export async function createProgram(data: CreateProgramDto): Promise<Program> {
  const program = await this.prisma.program.create({ data });
  return program;
}

// ❌ Bad
export async function CreateProgram(data) {
  return await this.prisma.program.create({ data });
}
```

### Naming Conventions

```typescript
// Variables & Functions: camelCase
const userId = '123';
function calculateTotal() {}

// Classes & Interfaces: PascalCase
class UserService {}
interface ProgramData {}

// Constants: UPPER_SNAKE_CASE
const MAX_PROGRAMS = 100;
const API_BASE_URL = '...';

// Private properties: _camelCase
private _internalState: string;

// Files: kebab-case
user-profile.service.ts
program-card.component.tsx
```

### File Organization

```typescript
// 1. Imports (external first, then internal)
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// 2. Interfaces/Types
interface ProgramFilters {
  country?: string;
  degree?: string;
}

// 3. Constants
const DEFAULT_PAGE_SIZE = 20;

// 4. Class/Function implementation
@Injectable()
export class ProgramService {
  // ...
}
```

### Linting & Formatting

```bash
# Format code with Prettier
npm run format

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix
```

**ESLint Configuration:**

```json
{
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "prettier"
  ],
  "rules": {
    "no-console": "warn",
    "no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "warn"
  }
}
```

---

## Environment Setup

### Required Tools

- Node.js 18+
- npm 9+
- Docker Desktop
- Git
- VS Code (recommended)

### VS Code Extensions

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "prisma.prisma",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next"
  ]
}
```

### VS Code Settings

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.preferences.importModuleSpecifier": "relative"
}
```

---

## Continuous Integration

### GitHub Actions Workflow

**On Pull Request:**
- Run linters
- Run tests
- Build project
- Check coverage thresholds

**On Merge to Main:**
- All of the above
- Deploy to staging
- Run E2E tests

```yaml
# .github/workflows/pr-check.yml
name: PR Check

on: [pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npm run typecheck

      - name: Test
        run: npm run test:cov

      - name: Build
        run: npm run build
```

---

## Deployment Process

### Staging Deployment

```bash
# Automatic on merge to main
# OR manually trigger
git push origin main

# Verify deployment
curl https://staging-api.example.com/health
```

### Production Deployment

```bash
# 1. Create release branch
git checkout -b release/v1.2.0

# 2. Update version
npm version patch  # or minor, major

# 3. Create tag
git tag -a v1.2.0 -m "Release v1.2.0"

# 4. Push tag
git push origin v1.2.0

# 5. Deployment triggers automatically
# OR manual approval required in GitHub Actions
```

---

## Troubleshooting

### Git Issues

**Merge Conflicts:**

```bash
# During rebase
git rebase main

# If conflicts
# 1. Resolve conflicts in files
# 2. Add resolved files
git add .
# 3. Continue rebase
git rebase --continue

# If too complex, abort and merge instead
git rebase --abort
git merge main
```

**Undo Last Commit (not pushed):**

```bash
git reset --soft HEAD~1  # Keep changes
git reset --hard HEAD~1  # Discard changes
```

**Undo Pushed Commit:**

```bash
# Create revert commit
git revert <commit-hash>
git push origin main
```

### Build Issues

```bash
# Clear cache
rm -rf node_modules
npm install

# Clear build artifacts
rm -rf dist/ .next/

# Reset database
npx prisma migrate reset
```

---

## Daily Workflow Checklist

### Starting the Day

- [ ] Pull latest changes from main
- [ ] Check PROGRESS_TRACKER.md for today's tasks
- [ ] Start Docker services
- [ ] Run the application locally

### During Development

- [ ] Commit frequently with clear messages
- [ ] Run tests before pushing
- [ ] Keep branch up to date with main
- [ ] Update PROGRESS_TRACKER.md

### End of Day

- [ ] Push all commits
- [ ] Update task status in PROGRESS_TRACKER.md
- [ ] Create PR if feature is complete
- [ ] Plan tomorrow's tasks

---

## Team Communication

### Daily Standup (Async)

Update in PROGRESS_TRACKER.md:

```markdown
### [Date]

**Yesterday:**
- Completed: Task 1.2.3 - JWT authentication
- Progress: 80% done with login flow

**Today:**
- Planning to work on: Task 1.2.4 - Profile endpoints
- Expected completion: Task 1.2.3

**Blockers:**
- Waiting for API design review
```

### Pull Request Reviews

- Tag reviewers in PR
- Use GitHub discussions for questions
- Mark PRs as "Ready for Review" when complete

---

## Best Practices

1. **Commit Often** - Small, focused commits
2. **Test Locally** - Always test before pushing
3. **Write Tests** - Add tests with new features
4. **Document** - Update docs with changes
5. **Review Code** - Review own code before requesting review
6. **Stay Updated** - Pull from main daily
7. **Communicate** - Keep team informed of progress

---

**Last Updated:** November 7, 2025
**Version:** 1.0
