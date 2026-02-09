export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface ClassGroup {
  id: string;
  name: string;
  level?: string;
}

export interface Subject {
  id: string;
  name: string;
  coefficient: number;
}

export interface Teacher {
  id: string;
  userId: string;
  user: {
    firstName: string;
    lastName: string;
  };
}

export interface Student {
  id: string;
  userId: string;
  classGroupId: string;
  studentNumber?: string;
  user: {
    firstName: string;
    lastName: string;
  };
}

export interface ScheduleSession {
  id: string;
  classGroupId: string;
  subjectId: string;
  teacherId: string;
  startAt: string;
  endAt: string;
  room?: string;
  title?: string;
  classGroup: ClassGroup;
  subject: Subject;
  teacher: {
    user: {
      firstName: string;
      lastName: string;
    };
  };
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  teacherId: string;
  value: number;
  type: 'DEVOIR' | 'EXAMEN' | 'TP' | 'PROJET';
  gradedAt: string;
  comment?: string;
  subject: Subject;
  teacher: {
    user: {
      firstName: string;
      lastName: string;
    };
  };
}

export interface SubjectAverage {
  subjectId: string;
  subjectName: string;
  coefficient: number;
  average: number | null;
  gradesCount: number;
}

export interface StudentAverages {
  studentId: string;
  perSubject: SubjectAverage[];
  overallAverage: number | null;
}
