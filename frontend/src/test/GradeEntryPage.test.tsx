import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { GradeEntryPage } from '../pages/GradeEntryPage';
import { AuthProvider } from '../contexts/AuthContext';

// Mock the api module
vi.mock('../services/api', () => ({
  api: {
    getStudents: vi.fn().mockResolvedValue([
      { id: 's1', user: { firstName: 'Marie', lastName: 'Martin' }, studentNumber: 'S-001' },
    ]),
    getSubjects: vi.fn().mockResolvedValue([
      { id: 'sub1', name: 'Math', coefficient: 4 },
    ]),
    createGrade: vi.fn(),
    setToken: vi.fn(),
  },
}));

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn().mockImplementation((key: string) => {
    if (key === 'token') return 'test-token';
    if (key === 'user') return JSON.stringify({ id: '1', role: 'TEACHER', firstName: 'Test', lastName: 'User' });
    return null;
  }),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

import { api } from '../services/api';

const renderGradeEntryPage = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <GradeEntryPage />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('GradeEntryPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders grade entry form', async () => {
    renderGradeEntryPage();

    await waitFor(() => {
      expect(screen.getByLabelText(/student/i)).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/subject/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/grade/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/type/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save grade/i })).toBeInTheDocument();
  });

  it('validates grade value between 0 and 20', async () => {
    const user = userEvent.setup();
    renderGradeEntryPage();

    await waitFor(() => {
      expect(screen.getByLabelText(/student/i)).toBeInTheDocument();
    });

    const gradeInput = screen.getByLabelText(/grade/i);
    
    // Check min and max attributes
    expect(gradeInput).toHaveAttribute('min', '0');
    expect(gradeInput).toHaveAttribute('max', '20');
  });

  it('submits grade successfully', async () => {
    const user = userEvent.setup();
    (api.createGrade as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      id: 'g1',
      value: 15,
      type: 'EXAMEN',
    });

    renderGradeEntryPage();

    await waitFor(() => {
      expect(screen.getByLabelText(/student/i)).toBeInTheDocument();
    });

    // Fill out the form
    await user.selectOptions(screen.getByLabelText(/student/i), 's1');
    await user.selectOptions(screen.getByLabelText(/subject/i), 'sub1');
    await user.type(screen.getByLabelText(/grade/i), '15');
    await user.selectOptions(screen.getByLabelText(/type/i), 'EXAMEN');
    
    await user.click(screen.getByRole('button', { name: /save grade/i }));

    await waitFor(() => {
      expect(screen.getByText(/grade created successfully/i)).toBeInTheDocument();
    });
  });
});
