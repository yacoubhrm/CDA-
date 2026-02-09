# SPEC — School Management Application (CDA)
> Single Source of Truth for AI-driven development  
> Stack: React + Node.js + PostgreSQL  
> Rule: Any change here MUST update code + tests + docs.

---

## 1. Objective
Build a complete MVP school management application with:
- Authentication & roles
- Notes management with weighted averages
- Planning (sessions)
- Full automated tests
- UML documentation

The project must be **AI-oriented**:
- Schema/spec changes → AI updates implementation + tests automatically
- Tests validate all core functionalities

---

## 2. Tech Stack
### Backend
- Node.js + Express
- TypeScript
- PostgreSQL
- Prisma ORM
- Zod (validation)
- JWT (auth)
- bcrypt (password hashing)

### Frontend
- React (Vite)
- TypeScript
- React Router
- Minimal UI (functionality > design)

### Testing
- Backend: Vitest + Supertest
- Frontend: Vitest + React Testing Library
- E2E: Playwright (minimal)

---

## 3. Roles
- **ADMIN**
- **TEACHER**
- **STUDENT**

Authorization is role-based and context-based (assignments).

---

## 4. Business Rules

### 4.1 Notes
- Scale: **/20**
- Types: `DEVOIR`, `EXAMEN`, `TP`, `PROJET`
- A note is linked to:
  - Student
  - Subject
  - Teacher
- Averages:
  - Weighted by subject coefficient
- Constraints:
  - value ∈ [0..20]
  - Teacher can grade only if assigned to the student’s class + subject

---

### 4.2 Planning
- Planning = sessions
- Session fields:
  - startAt
  - endAt
  - subject
  - classGroup
  - teacher
- Creation:
  - ADMIN
  - TEACHER (only for own assignments)
- Conflicts:
  - Ignored (MVP)

---

### 4.3 School Structure
- One student belongs to **exactly one class group**
- A student cannot belong to multiple classes
- No school year / semesters (MVP simplicity)

---

## 5. Database Schema (Prisma Reference)

### Entities
- **User**
  - id
  - firstName
  - lastName
  - email (unique)
  - passwordHash
  - role
  - createdAt

- **Student**
  - id
  - userId (unique)
  - classGroupId
  - studentNumber? (optional)

- **Teacher**
  - id
  - userId (unique)

- **ClassGroup**
  - id
  - name
  - level? (optional)

- **Subject**
  - id
  - name
  - coefficient (int)

- **TeachingAssignment**
  - id
  - teacherId
  - classGroupId
  - subjectId
  - unique(teacherId, classGroupId, subjectId)

- **ScheduleSession**
  - id
  - classGroupId
  - subjectId
  - teacherId
  - startAt
  - endAt
  - room?
  - title?

- **Grade**
  - id
  - studentId
  - subjectId
  - teacherId
  - value
  - type
  - gradedAt
  - comment?

---

## 6. API Contract (Mandatory)

### Auth
- `POST /auth/login`

---

### Admin
- CRUD `/users`
- CRUD `/class-groups`
- CRUD `/subjects`
- `POST /teachers`
- `POST /students`
- `POST /assignments`

---

### Planning
- `GET /schedule?start&end`
  - STUDENT: only own class
  - TEACHER: only assigned classes
  - ADMIN: all

- `POST /schedule`
- `PUT /schedule/:id`
- `DELETE /schedule/:id`

---

### Grades
- `POST /grades`
- `GET /grades/student/:studentId`
- `GET /grades/class/:classGroupId`
- `GET /averages/student/:studentId`

Access rules must be enforced strictly.

---

## 7. Testing Requirements (Mandatory)

### Backend
Tests must cover:
- Authentication success & failure
- Role-based access control
- Grade creation rules
- Grade value validation
- Schedule visibility per role
- Weighted average correctness

### Frontend
Tests must cover:
- Login flow
- Grade input validation
- Schedule rendering

### E2E
Minimal scenario:
- Teacher logs in → creates grade
- Student logs in → sees grade

---

## 8. Data Seeding
Seed must create:
- 1 admin
- 1 teacher + assignment
- 1 student in a class
- 2 subjects (with different coefficients)
- Sessions + grades

---

## 9. Documentation Outputs
The following files must be generated in `/docs/uml`:
- usecase.puml
- class-diagram.puml
- sequence-grade.puml
- sequence-schedule.puml
- deployment.puml

---

## 10. AI Rules (Critical)
When this spec changes, the AI MUST:
1. Update Prisma schema + migrations
2. Update validation
