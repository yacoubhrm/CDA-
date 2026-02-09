import { useState, useEffect } from 'react';
import { Navigation } from '../components/Navigation';
import { api } from '../services/api';
import { ScheduleSession } from '../types';

export function SchedulePage() {
  const [sessions, setSessions] = useState<ScheduleSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async () => {
    try {
      setIsLoading(true);
      const data = await api.getSchedule();
      setSessions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load schedule');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <>
      <Navigation />
      <div className="container">
        <h1 className="page-title">Schedule</h1>

        {error && <div className="error-message">{error}</div>}

        {isLoading ? (
          <div>Loading schedule...</div>
        ) : sessions.length === 0 ? (
          <div className="card">No scheduled sessions found.</div>
        ) : (
          <div className="card">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Subject</th>
                  <th>Class</th>
                  <th>Teacher</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Room</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((session) => (
                  <tr key={session.id}>
                    <td>{session.title || '-'}</td>
                    <td>{session.subject.name}</td>
                    <td>{session.classGroup.name}</td>
                    <td>
                      {session.teacher.user.firstName} {session.teacher.user.lastName}
                    </td>
                    <td>{formatDateTime(session.startAt)}</td>
                    <td>{formatDateTime(session.endAt)}</td>
                    <td>{session.room || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
