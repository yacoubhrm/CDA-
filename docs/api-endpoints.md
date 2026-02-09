# API Endpoints — School Management App (CDA)
> Derived from `docs/SPEC.md`
> Single Source of Truth for API behavior.
> Any change here MUST update code + tests.

---

## Base URL
- Local development: http://localhost:3000

---

## Authentication

### POST /auth/login
Authenticate a user and return a JWT token.

Request:
{
  "email": "admin@school.local",
  "password": "admin123"
}

Response 200:
{
  "accessToken": "jwt_token_here",
  "user": {
    "id": "uuid",
    "role": "ADMIN",
    "firstName": "Admin",
    "lastName": "User",
    "email": "admin@school.local"
  }
}

Errors:
- 401 Unauthorized

---

## Authorization
All protected endpoints require:
Authorization: Bearer <accessToken>

Roles:
- ADMIN
- TEACHER
- STUDENT

---

## Admin — Users (ADMIN only)

GET /users  
POST /users  
GET /users/:id  
PUT /users/:id  
DELETE /users/:id  

---

## Admin — Class Groups (ADMIN only)

GET /class-groups  
POST /class-groups  
GET /class-groups/:id  
PUT /class-groups/:id  
DELETE /class-groups/:id  

---

## Admin — Subjects (ADMIN only)

GET /subjects  
POST /subjects  
GET /subjects/:id  
PUT /subjects/:id  
DELETE /subjects/:id  

Subject creation request:
{
  "name": "Math",
  "coefficient": 3
}

---

## Admin — Teachers (ADMIN only)

POST /teachers
{
  "userId": "uuid"
}

---

## Admin — Students (ADMIN only)

POST /students
{
  "userId": "uuid",
  "classGroupId": "uuid",
  "studentNumber": "S-2026-001"
}

---

## Admin — Teaching Assignments (ADMIN only)

POST /assignments
{
  "teacherId": "uuid",
  "classGroupId": "uuid",
  "subjectId": "uuid"
}

---

## Planning (Schedule Sessions)

GET /schedule?start=ISO&end=ISO  
POST /schedule  
PUT /schedule/:id  
DELETE /schedule/:id  

Rules:
- STUDENT: only own class sessions
- TEACHER: only assigned classes/subjects
- ADMIN: all

---

## Grades

POST /grades  
GET /grades/student/:studentId  
GET /grades/class/:classGroupId  

Grade creation request:
{
  "studentId": "uuid",
  "subjectId": "uuid",
  "value": 15.5,
  "type": "EXAMEN",
  "gradedAt": "2026-02-02T10:00:00Z",
  "comment": "Good work"
}

Rules:
- value ∈ [0..20]
- Teacher must have assignment for class + subject

---

## Averages

GET /averages/student/:studentId

Response:
{
  "studentId": "uuid",
  "perSubject": [
    {
      "subjectId": "uuid",
      "subjectName": "Math",
      "coefficient": 3,
      "average": 14.5
    }
  ],
  "overallAverage": 13.7
}

---

## Status Codes
- 200 OK
- 201 Created
- 400 Bad Request
- 401 Unauthorized
- 403 Forbidden
- 404 Not Found
- 409 Conflict

---

## Jury Demo Flow
1. Admin login
2. Create class + subjects
3. Create teacher + student
4. Assign teacher to class+subject
5. Teacher creates schedule + grade
6. Student views grades + averages
