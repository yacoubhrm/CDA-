# AI-Driven Development Workflow

This document describes the AI-driven development workflow for the School Management Application.

## 🤖 AI Development Principles

### Single Source of Truth
All development is driven by two core specification files:
- `docs/SPEC.md` - Business rules, data model, and requirements
- `docs/api-endpoints.md` - API contract and behavior

### AI Agent Rules
1. **Spec-First**: Always implement exactly what the specification documents describe
2. **Tests-First**: Write tests before implementation when possible
3. **Consistency**: If code diverges from spec, update code + tests to match spec
4. **No Questions**: Make reasonable defaults consistent with the spec
5. **Complete Output**: After each change, provide:
   - List of files created/changed
   - Commands to run
   - Test status

## 📋 Workflow Steps

### When Modifying the Specification

1. **Update SPEC.md or api-endpoints.md**
2. **AI Agent Updates**:
   - Prisma schema + migrations (if data model changed)
   - Zod validation schemas
   - Route handlers
   - Tests
   - Frontend components (if needed)
3. **Verify Tests Pass**
4. **Update UML Diagrams** (if structure changed)

### When Adding a Feature

1. **Document in SPEC.md**
2. **Define API in api-endpoints.md**
3. **AI generates**:
   - Backend tests
   - Backend implementation
   - Frontend tests
   - Frontend implementation
4. **Run full test suite**
5. **Update documentation**

## 🔄 AI Agent Commands

### Mission-Based Development

The project uses mission-based development where each mission focuses on a specific area:

| Mission | Focus |
|---------|-------|
| 1 | Repository scaffold |
| 2 | Database + Prisma + Seed |
| 3 | Authentication & RBAC |
| 4 | Admin CRUD operations |
| 5 | Schedule/Planning module |
| 6 | Grades & Averages |
| 7 | Frontend implementation |
| 8 | E2E tests |
| 9 | UML documentation |
| 10 | CI/CD pipeline |

### Typical AI Prompt Structure

```
MISSION: [Mission Name]

SOURCE OF TRUTH:
- docs/SPEC.md
- docs/api-endpoints.md

TASK:
[Specific task description]

REQUIREMENTS:
1. Implement [feature]
2. Write tests covering [scenarios]
3. Follow [rules from spec]

OUTPUT:
- Files created/changed
- Commands to run
- Test results
```

## 🧪 Testing Strategy

### Backend Tests (Vitest + Supertest)
- Authentication success/failure
- Role-based access control
- Grade validation (0-20)
- Assignment verification
- Weighted average calculation

### Frontend Tests (Vitest + React Testing Library)
- Login flow
- Form validation
- Component rendering
- API integration

### E2E Tests (Playwright)
- Teacher creates grade flow
- Student views grades flow
- Schedule viewing

## 📁 File Naming Conventions

### Backend
- Routes: `src/routes/[entity].routes.ts`
- Schemas: `src/schemas/[entity].schema.ts`
- Tests: `src/test/[feature].test.ts`

### Frontend
- Pages: `src/pages/[Name]Page.tsx`
- Components: `src/components/[Name].tsx`
- Tests: `src/test/[Name].test.tsx`

## 🔧 Schema Change Protocol

When the Prisma schema changes:

1. **Update `prisma/schema.prisma`**
2. **Create migration**: `npm run db:migrate -- --name [change_description]`
3. **Update Zod schemas** in `src/schemas/`
4. **Update route handlers** if needed
5. **Update tests** to cover new behavior
6. **Update seed script** if new entities added
7. **Update API documentation**

## 📊 Verification Checklist

Before completing any mission:

- [ ] All backend tests pass
- [ ] All frontend tests pass
- [ ] No TypeScript errors
- [ ] No ESLint warnings
- [ ] Code matches specification
- [ ] API matches api-endpoints.md
- [ ] Database matches SPEC.md schema
- [ ] UML diagrams are current

## 🚀 Deployment Readiness

The application is deployment-ready when:

1. All tests pass (backend, frontend, e2e)
2. CI pipeline is green
3. UML documentation is complete
4. README is comprehensive
5. Demo accounts work correctly
6. All API endpoints function as documented
