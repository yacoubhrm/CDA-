# School Management Application (CDA)

A full-stack school management application built with React, Node.js, and PostgreSQL.

## 🎯 Features

- **Authentication & Authorization**: JWT-based auth with role-based access control (ADMIN, TEACHER, STUDENT)
- **User Management**: CRUD operations for users, teachers, students
- **Class Management**: Class groups and subject management with coefficients
- **Schedule Management**: Session scheduling with role-based visibility
- **Grade Management**: Grade entry with validation (0-20 scale) and weighted averages
- **Teaching Assignments**: Link teachers to classes and subjects

## 🏗️ Tech Stack

### Backend
- Node.js + Express
- TypeScript
- PostgreSQL + Prisma ORM
- JWT Authentication
- Zod Validation
- Vitest + Supertest

### Frontend
- React + Vite
- TypeScript
- React Router
- Vitest + React Testing Library

### E2E Testing
- Playwright

## 📁 Project Structure

```
school-app/
├── backend/                 # Node.js API
│   ├── prisma/             # Database schema & migrations
│   ├── src/
│   │   ├── lib/            # Config, Prisma client
│   │   ├── middleware/     # Auth, error handling
│   │   ├── routes/         # API route handlers
│   │   ├── schemas/        # Zod validation schemas
│   │   └── test/           # Backend tests
│   └── package.json
├── frontend/               # React SPA
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   ├── services/       # API client
│   │   ├── test/           # Frontend tests
│   │   └── types/          # TypeScript types
│   └── package.json
├── e2e/                    # Playwright E2E tests
├── docs/
│   ├── SPEC.md             # Specification
│   ├── api-endpoints.md    # API documentation
│   └── uml/                # UML diagrams
└── docker-compose.yml
```

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- Docker & Docker Compose
- npm or yarn

### 1. Start Database

```bash
docker-compose up -d
```

### 2. Setup Backend

```bash
cd backend
cp .env.example .env
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

### 3. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Access Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## 👤 Demo Accounts

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@school.local     | admin123    |
| Teacher | teacher@school.local   | teacher123  |
| Student | student@school.local   | student123  |
| Student | student2@school.local  | student123  |

## 🧪 Running Tests

### Backend Tests

```bash
cd backend
npm test
```

### Frontend Tests

```bash
cd frontend
npm test
```

### E2E Tests

```bash
cd e2e
npm install
npx playwright install
npm test
```

## 📊 API Endpoints

### Authentication
- `POST /auth/login` - User login

### Admin Only
- `GET/POST/PUT/DELETE /users` - User management
- `GET/POST/PUT/DELETE /class-groups` - Class group management
- `GET/POST/PUT/DELETE /subjects` - Subject management
- `POST /teachers` - Create teacher profile
- `POST /students` - Create student profile
- `POST /assignments` - Create teaching assignments

### Schedule
- `GET /schedule` - View schedule (filtered by role)
- `POST /schedule` - Create session (ADMIN, TEACHER)
- `PUT /schedule/:id` - Update session
- `DELETE /schedule/:id` - Delete session

### Grades
- `POST /grades` - Create grade (ADMIN, TEACHER)
- `GET /grades/student/:studentId` - Get student grades
- `GET /grades/class/:classGroupId` - Get class grades

### Averages
- `GET /averages/student/:studentId` - Get weighted averages

## 📐 Business Rules

### Grades
- Scale: 0-20
- Types: DEVOIR, EXAMEN, TP, PROJET
- Teachers can only grade students in their assigned classes/subjects
- Averages are weighted by subject coefficient

### Schedule
- Teachers can only create sessions for their assignments
- Students see only their class schedule
- Teachers see only their assigned sessions
- Admins see all sessions

### Students
- Each student belongs to exactly one class group

## 📄 UML Documentation

UML diagrams are available in `/docs/uml/`:
- `usecase.puml` - Use case diagram
- `class-diagram.puml` - Class diagram
- `sequence-grade.puml` - Grade creation sequence
- `sequence-schedule.puml` - Schedule management sequence
- `deployment.puml` - Deployment diagram

## 🎬 Jury Demo Flow

1. **Admin Login** → admin@school.local / admin123
2. **Create Class** → Add new class group
3. **Create Subjects** → Add subjects with coefficients
4. **Create Users** → Create teacher and student users
5. **Setup Profiles** → Create teacher/student profiles
6. **Assign Teacher** → Link teacher to class + subject
7. **Teacher Login** → teacher@school.local / teacher123
8. **Create Schedule** → Add session for the class
9. **Enter Grades** → Grade students
10. **Student Login** → student@school.local / student123
11. **View Schedule** → See class schedule
12. **View Grades** → See grades and weighted averages

## 🔧 Environment Variables

### Backend (.env)
```
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/school_app?schema=public"
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h
BCRYPT_ROUNDS=10
```

## 📝 License

This project is for educational purposes (CDA certification).
