export const PRIORITY_RANK = { high: 3, medium: 2, low: 1 };

export function priorityLabel(p) {
  return { high: 'High', medium: 'Medium', low: 'Low' }[p] || p;
}

export function statusLabel(s) {
  return (
    {
      'not-started': 'Not Started',
      'in-progress': 'In Progress',
      completed: 'Completed',
    }[s] || s
  );
}

export function recurringLabel(r) {
  return (
    {
      none: 'None',
      daily: 'Daily',
      weekly: 'Weekly',
      biweekly: 'Bi-weekly',
      monthly: 'Monthly',
    }[r] || r
  );
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateShort(isoOrStr) {
  return new Date(isoOrStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function daysUntil(iso) {
  return Math.ceil((new Date(iso) - new Date()) / 86400000);
}

export function hoursUntil(iso) {
  return Math.round((new Date(iso) - new Date()) / 3600000);
}

export function getCountdownLabel(iso, status) {
  if (status === 'completed') return { text: '✓ Completed', cls: 'done' };
  const days = daysUntil(iso);
  if (days < 0) return { text: `Overdue by ${Math.abs(days)}d`, cls: 'overdue' };
  if (days === 0) {
    const h = hoursUntil(iso);
    if (h <= 0) return { text: 'Overdue', cls: 'overdue' };
    return { text: `Due in ${h}h`, cls: 'urgent' };
  }
  if (days <= 2) return { text: `${days}d left`, cls: 'urgent' };
  if (days <= 7) return { text: `${days}d left`, cls: 'warning' };
  return { text: `${days}d left`, cls: 'safe' };
}

export function detectConflicts(tasks, settings) {
  const results = [];
  if (!settings?.conflictAlerts && !settings?.overloadAlerts) return results;

  const active = tasks.filter((t) => t.status !== 'completed');
  const byDay = {};

  for (const t of active) {
    const dateStr = new Date(t.dueDate).toISOString().slice(0, 10);
    if (!byDay[dateStr]) byDay[dateStr] = [];
    byDay[dateStr].push(t);
  }

  for (const [dateStr, dayTasks] of Object.entries(byDay)) {
    if (settings.conflictAlerts !== false) {
      const highTasks = dayTasks.filter((t) => t.priority === 'high');
      if (highTasks.length >= 2) {
        results.push({
          type: 'conflict',
          date: dateStr,
          count: highTasks.length,
          message: `Conflict: ${highTasks.length} HIGH-priority assignments due on ${formatDateShort(dateStr)} (${highTasks
            .map((t) => t.title)
            .join(', ')}).`,
        });
      }
    }
    if (settings.overloadAlerts !== false && dayTasks.length >= 3) {
      results.push({
        type: 'overload',
        date: dateStr,
        count: dayTasks.length,
        message: `Overload: ${dayTasks.length} assignments due on ${formatDateShort(dateStr)} – consider balancing study hours.`,
      });
    }
  }
  return results;
}

export function exportTasksCSV(tasks) {
  const headers = [
    'ID',
    'Course',
    'Title',
    'Due Date',
    'Priority',
    'Progress (%)',
    'Status',
    'Est. Hours',
    'Recurring',
    'Notes',
  ];
  const rows = tasks.map((t) =>
    [
      t.id,
      `"${(t.course || '').replace(/"/g, '""')}"`,
      `"${(t.title || '').replace(/"/g, '""')}"`,
      formatDateTime(t.dueDate),
      t.priority,
      t.progress,
      t.status,
      t.estimatedHours ?? 2,
      t.recurring,
      `"${(t.notes || '').replace(/"/g, '""')}"`,
    ].join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

export function downloadBlob(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
