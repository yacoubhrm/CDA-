import { useState, useEffect, FormEvent } from 'react';
import { Navigation } from '../components/Navigation';
import { api } from '../services/api';
import { Student, Subject } from '../types';

export function GradeEntryPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [gradeValue, setGradeValue] = useState('');
  const [gradeType, setGradeType] = useState('DEVOIR');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [studentsData, subjectsData] = await Promise.all([
        api.getStudents(),
        api.getSubjects(),
      ]);
      setStudents(studentsData);
      setSubjects(subjectsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const value = parseFloat(gradeValue);
    if (isNaN(value) || value < 0 || value > 20) {
      setError('Grade must be between 0 and 20');
      return;
    }

    try {
      setIsSubmitting(true);
      await api.createGrade({
        studentId: selectedStudent,
        subjectId: selectedSubject,
        value,
        type: gradeType,
        gradedAt: new Date().toISOString(),
        comment: comment || undefined,
      });
      setSuccess('Grade created successfully!');
      // Reset form
      setGradeValue('');
      setComment('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create grade');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navigation />
      <div className="container">
        <h1 className="page-title">Grade Entry</h1>

        {isLoading ? (
          <div>Loading...</div>
        ) : (
          <div className="card">
            <form onSubmit={handleSubmit}>
              {error && <div className="error-message">{error}</div>}
              {success && <div className="success-message">{success}</div>}

              <div className="form-group">
                <label htmlFor="student">Student</label>
                <select
                  id="student"
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  required
                >
                  <option value="">Select a student</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.user.firstName} {student.user.lastName}
                      {student.studentNumber && ` (${student.studentNumber})`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="subject">Subject</label>
                <select
                  id="subject"
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  required
                >
                  <option value="">Select a subject</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name} (coef. {subject.coefficient})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="value">Grade (0-20)</label>
                <input
                  id="value"
                  type="number"
                  min="0"
                  max="20"
                  step="0.5"
                  value={gradeValue}
                  onChange={(e) => setGradeValue(e.target.value)}
                  placeholder="Enter grade"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="type">Type</label>
                <select
                  id="type"
                  value={gradeType}
                  onChange={(e) => setGradeType(e.target.value)}
                  required
                >
                  <option value="DEVOIR">Devoir</option>
                  <option value="EXAMEN">Examen</option>
                  <option value="TP">TP</option>
                  <option value="PROJET">Projet</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="comment">Comment (optional)</label>
                <textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Enter a comment"
                  rows={3}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Grade'}
              </button>
            </form>
          </div>
        )}
      </div>
    </>
  );
}
