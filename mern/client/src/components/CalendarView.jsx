import { useState } from 'react';
import { priorityLabel, statusLabel } from '../utils/taskUtils';

export default function CalendarView({ tasks, onSelectTask }) {
  const [calDate, setCalDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date().toISOString().slice(0, 10));

  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  const monthLabel = calDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const tasksByDate = {};
  for (const t of tasks) {
    const key = new Date(t.dueDate).toISOString().slice(0, 10);
    if (!tasksByDate[key]) tasksByDate[key] = [];
    tasksByDate[key].push(t);
  }

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);

  const selectedTasks = tasksByDate[selectedDay] || [];

  return (
    <section className="view active-view" aria-label="Assignment Calendar">
      <div className="calendar-container">
        <header className="calendar-header">
          <h1>Assignment Calendar</h1>
          <p className="calendar-subtitle">
            Click any date to inspect deadlines and estimated study load.
          </p>
        </header>

        <div className="cal-nav">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setCalDate(new Date(year, month - 1, 1))}
          >
            ◀ Prev
          </button>
          <h2 className="cal-month-label">{monthLabel}</h2>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setCalDate(new Date(year, month + 1, 1))}
          >
            Next ▶
          </button>
        </div>

        <div className="cal-grid-wrap">
          <div className="cal-weekdays">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="cal-grid" role="grid">
            {Array.from({ length: firstDay }).map((_, idx) => (
              <div key={`prev-${idx}`} className="cal-day other-month">
                <span className="day-num">{prevDays - firstDay + idx + 1}</span>
              </div>
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(
                2,
                '0'
              )}`;
              const dayTasks = tasksByDate[dateStr] || [];

              return (
                <div
                  key={dateStr}
                  role="gridcell"
                  className={`cal-day ${dateStr === todayStr ? 'today' : ''} ${
                    dateStr === selectedDay ? 'selected' : ''
                  }`}
                  onClick={() => setSelectedDay(dateStr)}
                >
                  <div className="day-num">{day}</div>
                  <div className="cal-dots-wrap">
                    {dayTasks.slice(0, 4).map((t) => (
                      <span
                        key={t.id}
                        className={`cal-dot ${t.priority}`}
                        title={`${t.title} (${t.priority})`}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="cal-detail-panel">
          <h3>
            Deadlines for{' '}
            {new Date(`${selectedDay}T12:00:00`).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </h3>

          {selectedTasks.length === 0 ? (
            <p className="muted-note">No assignments due on this day.</p>
          ) : (
            <ul className="cal-detail-list">
              {selectedTasks.map((t) => (
                <li
                  key={t.id}
                  className={`cal-detail-item ${t.priority}`}
                  onClick={() => onSelectTask(t)}
                  style={{ cursor: 'pointer' }}
                >
                  <span className={`priority-badge ${t.priority}`}>
                    {priorityLabel(t.priority)}
                  </span>
                  <div>
                    <strong>{t.title}</strong>
                    <br />
                    <small>
                      {t.course} · {statusLabel(t.status)} · {t.estimatedHours ?? 2}h est.
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
