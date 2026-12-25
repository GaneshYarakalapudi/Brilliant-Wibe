import { useEffect, useState } from 'react';
import api from './AuthService';

export default function StudentAcademic({ kind }) {
  const isMarks = kind === 'marks';
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({ present: 0, absent: 0, percentage: 0 });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const url = isMarks ? '/student/me/marks' : '/student/me/attendance';
    api.get(url).then(({ data }) => {
      if (!active) return;
      if (isMarks) setRows(Array.isArray(data) ? data : []);
      else { setRows(Array.isArray(data.records) ? data.records : []); setSummary(data); }
    }).catch((requestError) => { if (active) setError(requestError.response?.data?.detail || 'Unable to load your academic records.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isMarks]);

  const totalScore = rows.reduce((sum, row) => sum + (Number(row.score) || 0), 0);
  const totalPossible = rows.reduce((sum, row) => sum + (Number(row.maximumScore) || 0), 0);
  return <section className="panel table-panel student-academic-panel"><div className="table-heading"><div><span className="section-kicker">Student record</span><h2>{isMarks ? 'My marks' : 'My attendance'}</h2><p>{isMarks ? 'Subject marks and semester results.' : 'Daily and subject attendance records.'}</p></div></div>
    {error && <p className="alert table-alert" role="alert">{error}</p>}
    {!loading && !error && isMarks && rows.length > 0 && <div className="student-academic-summary"><div><span>Total marks</span><strong>{totalScore} / {totalPossible}</strong></div><div><span>Overall percentage</span><strong>{totalPossible ? `${Math.round(1000 * totalScore / totalPossible) / 10}%` : '—'}</strong></div></div>}
    {!loading && !error && !isMarks && <div className="student-academic-summary"><div><span>Present days</span><strong>{summary.present}</strong></div><div><span>Absent days</span><strong>{summary.absent}</strong></div><div><span>Attendance</span><strong>{summary.percentage}%</strong></div></div>}
    <div className="table-wrap"><table className="student-table"><thead>{isMarks ? <tr><th>Subject</th><th>Semester</th><th>Marks</th><th>Percentage</th></tr> : <tr><th>Date</th><th>Subject</th><th>Status</th></tr>}</thead><tbody>{loading && <tr><td className="empty-state" colSpan={isMarks ? 4 : 3}>Loading…</td></tr>}{isMarks ? rows.map((row) => <tr key={row.id}><td className="student-name">{row.subject}</td><td>{row.semester || '—'}</td><td>{row.score} / {row.maximumScore}</td><td>{row.percentage}%</td></tr>) : rows.map((row) => <tr key={row.id}><td>{row.date}</td><td>{row.subject}</td><td><span className={row.status === 'PRESENT' ? 'attendance-present' : 'attendance-absent'}>{row.status}</span></td></tr>)}{!loading && !error && !rows.length && <tr><td className="empty-state" colSpan={isMarks ? 4 : 3}>{isMarks ? 'No marks have been recorded yet.' : 'No attendance records are available yet.'}</td></tr>}</tbody></table></div>
  </section>;
}
