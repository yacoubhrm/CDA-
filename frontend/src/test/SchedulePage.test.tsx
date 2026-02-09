import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { SchedulePage } from '../pages/SchedulePage';
import { AuthProvider } from '../contexts/AuthContext';

// Mock the api module
vi.mock('../services/api', () => ({
  api: {
    getSchedule: vi.fn().mockResolvedValue([
      {
        id: '1',
        title: 'Math Class',
        startAt: '2026-02-01T09:00:00Z',
        endAt: '2026-02-01T11:00:00Z',
        room: 'Room 101',
        classGroup: { id: '1', name: 'Class A' },
        subject: { id: '1', name: 'Mathematics', coefficient: 4 },
        teacher: { user: { firstName: 'John', lastName: 'Doe' } },
      },
    ]),
    setToken: vi.fn(),
  },
}));

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn().mockImplementation((key: string) => {
    if (key === 'token') return 'test-token';
    if (key === 'user') return JSON.stringify({ id: '1', role: 'STUDENT', firstName: 'Test', lastName: 'User' });
    return null;
  }),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

const renderSchedulePage = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <SchedulePage />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('SchedulePage', () => {
  it('renders schedule page title', async () => {
    renderSchedulePage();
    
    expect(screen.getByRole('heading', { name: /schedule/i })).toBeInTheDocument();
  });

  it('displays schedule sessions when loaded', async () => {
    renderSchedulePage();

    // Wait for the data to load
    await screen.findByText('Math Class');
    
    expect(screen.getByText('Mathematics')).toBeInTheDocument();
    expect(screen.getByText('Class A')).toBeInTheDocument();
    expect(screen.getByText('Room 101')).toBeInTheDocument();
  });
});
