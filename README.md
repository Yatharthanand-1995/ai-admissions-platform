# AI Admissions Platform

> A comprehensive study-abroad platform that guides students from program discovery through visa application with intelligent matching and personalized journey management.

## 🎯 Project Vision

Help students navigate the complex study-abroad journey with:
- Personalized program recommendations
- Scholarship discovery and eligibility matching
- Application deadline management
- Visa guidance and post-study work information
- ROI comparison and decision support

## 📊 Project Status

**Current Phase:** Phase 0 - Pre-Development Setup
**Progress:** 0/150 tasks (0%)
**Next Milestone:** M1 - Demo-able MVP (Week 3)

## 🛠️ Tech Stack

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** TailwindCSS
- **State Management:** Zustand + React Query
- **UI Components:** shadcn/ui

### Backend
- **Framework:** NestJS
- **Language:** TypeScript
- **ORM:** Prisma
- **Database:** PostgreSQL 15+

### Infrastructure
- **Cache:** Redis (Upstash)
- **Search:** Meilisearch
- **Storage:** S3-compatible (Cloudflare R2)
- **Hosting:** Vercel (Frontend) + Fly.io (Backend)

## 📁 Project Structure

```
ai-admissions-platform/
├── frontend/           # Next.js application
├── backend/            # NestJS API server
├── docs/              # Documentation
├── scripts/           # Utility scripts
├── docker/            # Docker configurations
├── IMPLEMENTATION_PLAN.md
├── PROGRESS_TRACKER.md
└── ROADMAP.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Docker Desktop
- Git

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd ai-admissions-platform

# Start local services (PostgreSQL, Redis, Meilisearch)
docker-compose up -d

# Frontend setup
cd frontend
npm install
cp .env.example .env.local
npm run dev

# Backend setup (in new terminal)
cd backend
npm install
cp .env.example .env
npx prisma migrate dev
npm run start:dev
```

### Environment Variables

See `.env.example` files in `frontend/` and `backend/` directories.

## 📚 Documentation

- [Implementation Plan](./IMPLEMENTATION_PLAN.md) - Detailed task breakdown
- [Progress Tracker](./PROGRESS_TRACKER.md) - Daily tracking
- [Roadmap](./ROADMAP.md) - High-level overview
- [API Documentation](./docs/api-authentication.md)
- [Architecture](./ARCHITECTURE.md) - Complete system architecture

## 🧪 Testing

```bash
# Backend tests
cd backend
npm run test              # Unit tests
npm run test:e2e          # E2E tests
npm run test:cov          # Coverage report

# Frontend tests
cd frontend
npm run test
```

## 🚢 Deployment

### Frontend (Vercel)
```bash
cd frontend
vercel --prod
```

### Backend (Fly.io)
```bash
cd backend
flyctl deploy
```

## 📈 Milestones

- [ ] **M1: Demo-able MVP** (Week 3) - Auth, Program browsing, Basic search
- [ ] **M2: Beta Launch** (Week 6) - Journey management, Scholarships
- [ ] **M3: Production Launch** (Week 10) - Enhanced features, Production ready

## 🤝 Contributing

1. Check [PROGRESS_TRACKER.md](./PROGRESS_TRACKER.md) for available tasks
2. Create a feature branch: `git checkout -b feature/task-id`
3. Make your changes
4. Run tests: `npm run test`
5. Commit: `git commit -m "feat: description (task 1.2.3)"`
6. Push and create a Pull Request

### Commit Convention

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `test:` Test additions/changes
- `refactor:` Code refactoring
- `chore:` Build/tooling changes

## 📝 License

[Add your license here]

## 👥 Team

- **Product Lead:** [Name]
- **Tech Lead:** [Name]
- **Developers:** [Names]

## 🔗 Links

- **Staging:** [URL]
- **Production:** [URL]
- **Design:** [Figma URL]
- **Project Board:** [GitHub Projects URL]

## 📞 Support

For questions or issues, please create an issue on GitHub.

---

**Last Updated:** November 7, 2025
**Version:** 0.1.0 (Pre-Alpha)
