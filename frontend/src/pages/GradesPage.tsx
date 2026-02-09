import { useState, useEffect } from 'react';
import { Navigation } from '../components/Navigation';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { Grade, StudentAverages } from '../types';

export function GradesPage() {
  const { user } = useAuth();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [averages, setAverages] = useState<StudentAverages | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'STUDENT') {
      loadStudentData();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  const loadStudentData = async () => {
    try {
      setIsLoading(true);
      // For students, we need to get their student ID from the backend
      // This is simplified - in production you'd have a separate endpoint
      const studentGrades = await api.getStudentGrades(user!.id);
      setGrades(studentGrades);

      const studentAverages = await api.getStudentAverages(user!.id);
      setAverages(studentAverages);
    } catch (err) {
      // If error, student ID might be different from user ID
      // Try to load anyway for demo purposes
      setError(err instanceof Error ? err.message : 'Failed to load grades');
    } finally {
      setIsLoading(false);
    }
  };

  const getGradeClass = (value: number) => {
    if (value >= 16) return 'grade-excellent';
    if (value >= 14) return 'grade-good';
    if (value >= 10) return 'grade-average';
    return 'grade-poor';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (user?.role !== 'STUDENT') {
    return (
      <>
        <Navigation />
        <div className="container">
          <h1 className="page-title">Grades</h1>
          <div className="card">
            <p>As a {user?.role}, you can view grades through the Grade Entry page.</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navigation />
      <div className="container">
        <h1 className="page-title">My Grades</h1>

        {error && <div className="error-message">{error}</div>}

        {isLoading ? (
          <div>Loading grades...</div>
        ) : (
          <>
            {/* Averages Summary */}
            {averages && (
              <div className="card">
                <h2>Averages</h2>
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-value">
                      {averages.overallAverage !== null ? averages.overallAverage.toFixed(2) : 'N/A'}
                    </div>
                    <div className="stat-label">Overall Average</div>
                  </div>
                  {averages.perSubject.map((subject) => (
                    <div key={subject.subjectId} className="stat-card">
                      <div className="stat-value">
                        {subject.average !== null ? subject.average.toFixed(2) : 'N/A'}
                      </div>
                      <div className="stat-label">
                        {subject.subjectName} (coef. {subject.coefficient})
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Grades List */}
            <div className="card">
              <h2>All Grades</h2>
              {grades.length === 0 ? (
                <p>No grades found.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Grade</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Comment</th>
                      <th>Teacher</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grades.map((grade) => (
                      <tr key={grade.id}>
                        <td>{grade.subject.name}</td>
                        <td>
                          <span className={`grade-badge ${getGradeClass(grade.value)}`}>
                            {grade.value}/20
                          </span>
                        </td>
                        <td>{grade.type}</td>
                        <td>{formatDate(grade.gradedAt)}</td>
                        <td>{grade.comment || '-'}</td>
                        <td>
                          {grade.teacher.user.firstName} {grade.teacher.user.lastName}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
