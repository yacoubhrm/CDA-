# Wireframes — School Management Application
> Low-fidelity wireframes matching implemented features
> Field names match API contract (api-endpoints.md)
> Last sync: 2026-02-03

---

## 1. Login Page

**Endpoint:** `POST /auth/login`

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                    SCHOOL MANAGEMENT                        │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │  Email                                              │   │
│   │  ┌───────────────────────────────────────────────┐  │   │
│   │  │ email@school.local                            │  │   │
│   │  └───────────────────────────────────────────────┘  │   │
│   │                                                     │   │
│   │  Password                                           │   │
│   │  ┌───────────────────────────────────────────────┐  │   │
│   │  │ ••••••••                                      │  │   │
│   │  └───────────────────────────────────────────────┘  │   │
│   │                                                     │   │
│   │  ┌───────────────────────────────────────────────┐  │   │
│   │  │              [ LOGIN ]                        │  │   │
│   │  └───────────────────────────────────────────────┘  │   │
│   │                                                     │   │
│   │  Demo accounts:                                     │   │
│   │  • Admin: admin@school.local / admin123             │   │
│   │  • Teacher: teacher@school.local / teacher123       │   │
│   │  • Student: student@school.local / student123       │   │
│   └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Form Fields:**
- `email` - Email input (required)
- `password` - Password input (required)

**Response Fields:**
- `accessToken` - JWT token stored in localStorage
- `user.id`, `user.role`, `user.firstName`, `user.lastName`, `user.email`

---

## 2. Dashboard Page (Role-Based)

**Available to:** All authenticated users

```
┌─────────────────────────────────────────────────────────────┐
│  [📅 Schedule]  [📊 Grades]  [✏️ Grade Entry*]  [Logout]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                      DASHBOARD                              │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Welcome, {firstName} {lastName}!                    │   │
│  │  Role: {role}                                        │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │     📅      │  │     📊      │  │     ✏️      │ *       │
│  │   View      │  │    View     │  │   Enter     │         │
│  │  Schedule   │  │   Grades    │  │   Grades    │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  {ROLE} Quick Actions                                │   │
│  │                                                       │   │
│  │  [ADMIN] Manage users, classes, subjects, assignments│   │
│  │  [TEACHER] View schedule and enter grades            │   │
│  │  [STUDENT] View schedule, grades, and averages       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘

* Grade Entry only visible for ADMIN and TEACHER roles
```

---

## 3. Teacher Add Grade Page

**Endpoint:** `POST /grades`
**Access:** ADMIN, TEACHER

```
┌─────────────────────────────────────────────────────────────┐
│  [📅 Schedule]  [📊 Grades]  [✏️ Grade Entry]  [Logout]     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                     GRADE ENTRY                             │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                       │   │
│  │  [Success: Grade created successfully!] (if success)  │   │
│  │  [Error: {error message}] (if error)                  │   │
│  │                                                       │   │
│  │  Student *                                            │   │
│  │  ┌───────────────────────────────────────────────┐   │   │
│  │  │ ▼ Select a student                            │   │   │
│  │  │   • Marie Martin (S-2026-001)                 │   │   │
│  │  │   • Pierre Bernard (S-2026-002)               │   │   │
│  │  └───────────────────────────────────────────────┘   │   │
│  │                                                       │   │
│  │  Subject *                                            │   │
│  │  ┌───────────────────────────────────────────────┐   │   │
│  │  │ ▼ Select a subject                            │   │   │
│  │  │   • Mathématiques (coef. 4)                   │   │   │
│  │  │   • Physique (coef. 3)                        │   │   │
│  │  └───────────────────────────────────────────────┘   │   │
│  │                                                       │   │
│  │  Grade * (0-20)                                       │   │
│  │  ┌───────────────────────────────────────────────┐   │   │
│  │  │ 15.5                                          │   │   │
│  │  └───────────────────────────────────────────────┘   │   │
│  │                                                       │   │
│  │  Type *                                               │   │
│  │  ┌───────────────────────────────────────────────┐   │   │
│  │  │ ▼ DEVOIR | EXAMEN | TP | PROJET               │   │   │
│  │  └───────────────────────────────────────────────┘   │   │
│  │                                                       │   │
│  │  Comment (optional)                                   │   │
│  │  ┌───────────────────────────────────────────────┐   │   │
│  │  │ Good work on the exam                         │   │   │
│  │  └───────────────────────────────────────────────┘   │   │
│  │                                                       │   │
│  │  ┌───────────────────────────────────────────────┐   │   │
│  │  │              [ SAVE GRADE ]                   │   │   │
│  │  └───────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Form Fields (match API):**
- `studentId` - UUID (from dropdown)
- `subjectId` - UUID (from dropdown)
- `value` - Float, min: 0, max: 20
- `type` - Enum: DEVOIR | EXAMEN | TP | PROJET
- `gradedAt` - DateTime (auto-set to current time)
- `comment` - String (optional)

**Validation:**
- Grade must be between 0 and 20 (client + server validated)
- Teacher must have TeachingAssignment for student's classGroup + subject

---

## 4a. Student Grades Page

**Endpoints:** 
- `GET /grades/student/:studentId`
- `GET /averages/student/:studentId`

**Access:** STUDENT (own grades only)

```
┌─────────────────────────────────────────────────────────────┐
│  [📅 Schedule]  [📊 Grades]  [Logout]                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                      MY GRADES                              │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                      AVERAGES                        │   │
│  │                                                       │   │
│  │  ┌───────────────┐  ┌───────────────┐               │   │
│  │  │    14.25      │  │    15.00      │               │   │
│  │  │   Overall     │  │ Mathématiques │               │   │
│  │  │   Average     │  │   (coef. 4)   │               │   │
│  │  └───────────────┘  └───────────────┘               │   │
│  │                                                       │   │
│  │  ┌───────────────┐  ┌───────────────┐               │   │
│  │  │    13.00      │  │     N/A       │               │   │
│  │  │   Physique    │  │   Français    │               │   │
│  │  │   (coef. 3)   │  │   (coef. 2)   │               │   │
│  │  └───────────────┘  └───────────────┘               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    GRADE HISTORY                     │   │
│  │                                                       │   │
│  │  ┌─────────┬────────────────┬───────┬────────────┐  │   │
│  │  │ Date    │ Subject        │ Value │ Type       │  │   │
│  │  ├─────────┼────────────────┼───────┼────────────┤  │   │
│  │  │ Feb 1   │ Mathématiques  │ 16.00 │ EXAMEN     │  │   │
│  │  │ Jan 28  │ Mathématiques  │ 14.00 │ DEVOIR     │  │   │
│  │  │ Jan 25  │ Physique       │ 13.00 │ TP         │  │   │
│  │  └─────────┴────────────────┴───────┴────────────┘  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Response Fields (averages):**
- `studentId` - UUID
- `perSubject[]` - Array with:
  - `subjectId`, `subjectName`, `coefficient`, `average`
- `overallAverage` - Weighted average calculation

**Response Fields (grades):**
- `id`, `studentId`, `subjectId`, `teacherId`
- `value`, `type`, `gradedAt`, `comment`
- `subject.name`, `teacher.user.firstName`, `teacher.user.lastName`

---

## 4b. Student Schedule Page

**Endpoint:** `GET /schedule?start=ISO&end=ISO`
**Access:** All authenticated users (filtered by role)

```
┌─────────────────────────────────────────────────────────────┐
│  [📅 Schedule]  [📊 Grades]  [Logout]                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                       SCHEDULE                              │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                       │   │
│  │  ┌──────────┬──────────┬──────────┬──────────┬─────┐ │   │
│  │  │ Title    │ Subject  │ Class    │ Teacher  │Room │ │   │
│  │  ├──────────┼──────────┼──────────┼──────────┼─────┤ │   │
│  │  │ Math     │ Mathéma- │ Termi-   │ Jean     │ A101│ │   │
│  │  │ Class    │ tiques   │ nale S1  │ Dupont   │     │ │   │
│  │  │          │          │          │          │     │ │   │
│  │  │ Start: Mon Feb 3, 09:00 AM                      │ │   │
│  │  │ End:   Mon Feb 3, 11:00 AM                      │ │   │
│  │  ├──────────┼──────────┼──────────┼──────────┼─────┤ │   │
│  │  │ Physics  │ Physique │ Termi-   │ Jean     │ B205│ │   │
│  │  │ Lab      │          │ nale S1  │ Dupont   │     │ │   │
│  │  │          │          │          │          │     │ │   │
│  │  │ Start: Mon Feb 3, 14:00 PM                      │ │   │
│  │  │ End:   Mon Feb 3, 16:00 PM                      │ │   │
│  │  └──────────┴──────────┴──────────┴──────────┴─────┘ │   │
│  │                                                       │   │
│  │  No scheduled sessions found. (if empty)              │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Response Fields (ScheduleSession):**
- `id` - UUID
- `title` - String (optional)
- `startAt` - DateTime
- `endAt` - DateTime
- `room` - String (optional)
- `classGroup.id`, `classGroup.name`
- `subject.id`, `subject.name`
- `teacher.user.firstName`, `teacher.user.lastName`

**Role-Based Filtering:**
- STUDENT: `WHERE classGroupId = user.classGroupId`
- TEACHER: `WHERE teacherId = user.teacherId`
- ADMIN: No filter (all sessions)

---

## Navigation Component

```
┌─────────────────────────────────────────────────────────────┐
│  School App    [Schedule]  [Grades]  [Grade Entry*] [Logout]│
└─────────────────────────────────────────────────────────────┘

* Grade Entry only visible for ADMIN and TEACHER roles
```

**Links:**
- `/schedule` - Schedule page (all roles)
- `/grades` - Grades page (all roles)
- `/grades/entry` - Grade Entry (ADMIN, TEACHER only)
- Logout - Clears localStorage, redirects to `/login`

---

## Component-Field Mapping Table

| Screen           | Component               | API Field(s)                    |
|------------------|------------------------|---------------------------------|
| Login            | Email input            | `email`                         |
| Login            | Password input         | `password`                      |
| Dashboard        | Welcome text           | `user.firstName`, `user.lastName`|
| Dashboard        | Role badge             | `user.role`                     |
| Grade Entry      | Student dropdown       | `studentId` (from `/students`)  |
| Grade Entry      | Subject dropdown       | `subjectId` (from `/subjects`)  |
| Grade Entry      | Grade input            | `value` (0-20)                  |
| Grade Entry      | Type dropdown          | `type` (enum)                   |
| Grade Entry      | Comment textarea       | `comment`                       |
| Grades           | Average cards          | `perSubject[].average`, `overallAverage` |
| Grades           | Grade table            | `value`, `type`, `gradedAt`, `subject.name` |
| Schedule         | Session rows           | `title`, `subject.name`, `classGroup.name`, `startAt`, `endAt`, `room` |

---

## Validation Rules (from SPEC.md)

| Field          | Rule                                          | Location        |
|----------------|-----------------------------------------------|-----------------|
| Grade value    | `0 ≤ value ≤ 20`                              | Client + Server |
| Email          | Valid email format                            | Client + Server |
| Password       | Required, min length                          | Client + Server |
| StudentId      | Must exist in database                        | Server          |
| SubjectId      | Must exist in database                        | Server          |
| TeacherId      | Must have assignment for class/subject        | Server          |

---

*Document auto-generated from implementation - 2026-02-03*
