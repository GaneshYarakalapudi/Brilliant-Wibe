import { useCallback, useEffect, useState } from 'react';
import api from './AuthService';
import ConfirmModal from './ConfirmModal';

const emptyMark = { studentId: '', subject: '', semester: '', score: '', maximumScore: '100' };
const emptyAttendance = { studentId: '', subject: '', date: new Date().toISOString().slice(0, 10), status: 'PRESENT' };

export default function AcademicManagement() {
  const [tab, setTab] = useState('marks');
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [markForm, setMarkForm] = useState(emptyMark);
  const [attendanceForm, setAttendanceForm] = useState(emptyAttendance);
  const [editingMark, setEditingMark] = useState(null);
  const [editingAttendance, setEditingAttendance] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    try {
      const [roster, markRows, attendanceRows] = await Promise.all([
        api.get('/admin/students'), api.get('/academic/marks'), api.get('/academic/attendance'),
      ]);
      setStudents(roster.data); setMarks(markRows.data); setAttendance(attendanceRows.data); setError('');
    } catch (requestError) { setError(requestError.response?.data?.detail || 'Unable to load academic records.'); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const performSave = async (kind) => {
    const isMark = kind === 'mark';
    const form = isMark ? markForm : attendanceForm;
    const editing = isMark ? editingMark : editingAttendance;
    try {
      if (isMark) {
        if (editing) await api.put(`/academic/marks/${editing.id}`, form); else await api.post('/academic/marks', form);
        setMarkForm(emptyMark); setEditingMark(null);
      } else {
        if (editing) await api.put(`/academic/attendance/${editing.id}`, form); else await api.post('/academic/attendance', form);
        setAttendanceForm(emptyAttendance); setEditingAttendance(null);
      }
      setMessage(editing ? 'Academic record updated.' : 'Academic record saved.'); setError(''); await load();
    } catch (requestError) { setError(requestError.response?.data?.detail || requestError.response?.data?.message || 'Unable to save academic record.'); }
    finally { setConfirm(null); }
  };

  const submit = (event, kind) => {
    event.preventDefault(); setError('');
    const editing = kind === 'mark' ? editingMark : editingAttendance;
    if (editing) setConfirm({ kind: 'update', title: 'Confirm Update?', message: 'Save these changes to the academic record?', run: () => performSave(kind) });
    else performSave(kind);
  };

  const deleteRecord = (kind, row) => setConfirm({
    kind: 'delete', title: 'Confirm Delete?', message: 'Delete this academic record? This cannot be undone.',
    run: async () => {
      try { await api.delete(`/academic/${kind === 'mark' ? 'marks' : 'attendance'}/${row.id}`); setMessage('Academic record deleted.'); await load(); }
      catch (requestError) { setError(requestError.response?.data?.detail || 'Unable to delete record.'); }
      finally { setConfirm(null); }
    },
  });

  const studentSelect = (value, onChange) => <label>Student<select required value={value} onChange={onChange}><option value="">Select student</option>{students.map((student) => <option key={student.id} value={student.id}>{student.name} · {student.rollNumber || student.email}</option>)}</select></label>;
  return <section className="panel academic-management"><div className="table-heading"><div><h2>Marks and attendance</h2><p>Record and update academic results and daily attendance.</p></div></div>
    <div className="academic-tabs"><button className={tab === 'marks' ? 'active' : ''} onClick={() => setTab('marks')}>Manage marks</button><button className={tab === 'attendance' ? 'active' : ''} onClick={() => setTab('attendance')}>Manage attendance</button></div>
    {message && <p className="success-message academic-message">{message}</p>}{error && <p className="alert academic-message" role="alert">{error}</p>}
    {tab === 'marks' ? <><form className="note-form academic-form" onSubmit={(event) => submit(event, 'mark')}><h3>{editingMark ? 'Update marks' : 'Add marks'}</h3>{studentSelect(markForm.studentId, (event) => setMarkForm({ ...markForm, studentId: event.target.value }))}<label>Subject<input required value={markForm.subject} onChange={(event) => setMarkForm({ ...markForm, subject: event.target.value })} /></label><label>Semester (optional)<input type="number" min="1" max="12" value={markForm.semester} onChange={(event) => setMarkForm({ ...markForm, semester: event.target.value })} /></label><label>Score<input required type="number" min="0" value={markForm.score} onChange={(event) => setMarkForm({ ...markForm, score: event.target.value })} /></label><label>Maximum score<input required type="number" min="1" value={markForm.maximumScore} onChange={(event) => setMarkForm({ ...markForm, maximumScore: event.target.value })} /></label><button className="button button-primary">{editingMark ? 'Save changes' : 'Add marks'}</button>{editingMark && <button type="button" className="button button-secondary" onClick={() => { setEditingMark(null); setMarkForm(emptyMark); }}>Cancel</button>}</form><div className="table-wrap"><table className="student-table"><thead><tr><th>Student</th><th>Subject</th><th>Semester</th><th>Score</th><th>Percentage</th><th>Actions</th></tr></thead><tbody>{marks.map((row) => <tr key={row.id}><td>{row.studentName}</td><td>{row.subject}</td><td>{row.semester || '—'}</td><td>{row.score} / {row.maximumScore}</td><td>{row.percentage}%</td><td><button className="button button-secondary button-small" onClick={() => { setEditingMark(row); setMarkForm({ studentId: String(row.studentId), subject: row.subject, semester: row.semester || '', score: row.score, maximumScore: row.maximumScore }); }}>Edit</button> <button className="button button-danger button-small" onClick={() => deleteRecord('mark', row)}>Delete</button></td></tr>)}{!marks.length && <tr><td className="empty-state" colSpan="6">No marks recorded yet.</td></tr>}</tbody></table></div></> : <><form className="note-form academic-form" onSubmit={(event) => submit(event, 'attendance')}><h3>{editingAttendance ? 'Update attendance' : 'Mark attendance'}</h3>{studentSelect(attendanceForm.studentId, (event) => setAttendanceForm({ ...attendanceForm, studentId: event.target.value }))}<label>Subject<input required value={attendanceForm.subject} onChange={(event) => setAttendanceForm({ ...attendanceForm, subject: event.target.value })} /></label><label>Date<input required type="date" value={attendanceForm.date} onChange={(event) => setAttendanceForm({ ...attendanceForm, date: event.target.value })} /></label><label>Status<select value={attendanceForm.status} onChange={(event) => setAttendanceForm({ ...attendanceForm, status: event.target.value })}><option value="PRESENT">Present</option><option value="ABSENT">Absent</option></select></label><button className="button button-primary">{editingAttendance ? 'Save changes' : 'Save attendance'}</button>{editingAttendance && <button type="button" className="button button-secondary" onClick={() => { setEditingAttendance(null); setAttendanceForm(emptyAttendance); }}>Cancel</button>}</form><div className="table-wrap"><table className="student-table"><thead><tr><th>Student</th><th>Subject</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{attendance.map((row) => <tr key={row.id}><td>{row.studentName}</td><td>{row.subject}</td><td>{row.date}</td><td>{row.status}</td><td><button className="button button-secondary button-small" onClick={() => { setEditingAttendance(row); setAttendanceForm({ studentId: String(row.studentId), subject: row.subject, date: row.date, status: row.status }); }}>Edit</button> <button className="button button-danger button-small" onClick={() => deleteRecord('attendance', row)}>Delete</button></td></tr>)}{!attendance.length && <tr><td className="empty-state" colSpan="5">No attendance recorded yet.</td></tr>}</tbody></table></div></>}
    <ConfirmModal open={!!confirm} kind={confirm?.kind} title={confirm?.title} message={confirm?.message} onCancel={() => setConfirm(null)} onConfirm={() => confirm?.run()} />
  </section>;
}
