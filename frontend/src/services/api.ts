import { AuthResponse, ScheduleSession, Grade, StudentAverages, Student, Subject, ClassGroup } from '../types';

const API_BASE_URL = '/api';

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  // Schedule
  async getSchedule(start?: string, end?: string): Promise<ScheduleSession[]> {
    const params = new URLSearchParams();
    if (start) params.append('start', start);
    if (end) params.append('end', end);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<ScheduleSession[]>(`/schedule${query}`);
  }

  // Grades
  async getStudentGrades(studentId: string): Promise<Grade[]> {
    return this.request<Grade[]>(`/grades/student/${studentId}`);
  }

  async createGrade(data: {
    studentId: string;
    subjectId: string;
    value: number;
    type: string;
    gradedAt: string;
    comment?: string;
  }): Promise<Grade> {
    return this.request<Grade>('/grades', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getClassGrades(classGroupId: string): Promise<Grade[]> {
    return this.request<Grade[]>(`/grades/class/${classGroupId}`);
  }

  // Averages
  async getStudentAverages(studentId: string): Promise<StudentAverages> {
    return this.request<StudentAverages>(`/averages/student/${studentId}`);
  }

  // Admin - Students
  async getStudents(): Promise<Student[]> {
    return this.request<Student[]>('/students');
  }

  // Admin - Subjects
  async getSubjects(): Promise<Subject[]> {
    return this.request<Subject[]>('/subjects');
  }

  // Admin - Class Groups
  async getClassGroups(): Promise<ClassGroup[]> {
    return this.request<ClassGroup[]>('/class-groups');
  }
}

export const api = new ApiClient();
