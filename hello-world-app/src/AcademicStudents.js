import { useEffect, useMemo, useState } from 'react';
import api from './AuthService';

export default function AcademicStudents() {
  const [students, setStudents] = useState([]);
  const [level, setLevel] = useState('');
  const [classGrade, setClassGrade] = useState('');
  const [course, setCourse] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/admin/students', { params: { academicLevel: level || undefined, classGrade: classGrade || undefined, course: course || undefined, search: search || undefined } })
      .then(({ data }) => { if (active) { setStudents(data); setError(''); } })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.detail || 'Unable to load student accounts.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [level, classGrade, course, search]);

  const courses = useMemo(() => [...new Set(students.map((student) => student.course).filter(Boolean))].sort(), [students]);
  return <section className="panel table-panel"><div className="table-heading"><div><h2>Academic student roster</h2><p>Filter student accounts by level, class, course, or student details.</p></div><span className="student-count">{students.length}</span></div>
    <div className="roster-filters"><input aria-label="Search students" placeholder="Search name, email, or roll number" value={search} onChange={(event) => setSearch(event.target.value)} /><select aria-label="Academic level" value={level} onChange={(event) => { setLevel(event.target.value); setClassGrade(''); setCourse(''); }}><option value="">All academic levels</option><option value="SCHOOL">School</option><option value="COLLEGE">College</option></select>{level === 'SCHOOL' && <select aria-label="Class" value={classGrade} onChange={(event) => setClassGrade(event.target.value)}><option value="">All classes</option>{Array.from({ length: 12 }, (_, index) => String(index + 1)).map((grade) => <option key={grade} value={grade}>Class {grade}</option>)}</select>}{level === 'COLLEGE' && <select aria-label="Course" value={course} onChange={(event) => setCourse(event.target.value)}><option value="">All courses</option>{courses.map((value) => <option key={value} value={value}>{value}</option>)}</select>}</div>
    {error && <p className="alert table-alert" role="alert">{error}</p>}
    <div className="table-wrap"><table className="student-table"><thead><tr><th>Name</th><th>Roll number</th><th>Level / program</th><th>Class / course</th><th>Department / section</th><th>Academic year</th><th>Email</th></tr></thead><tbody>{students.map((student) => <tr key={student.id}><td className="student-name">{student.name}</td><td>{student.rollNumber}</td><td>{student.academicLevel || 'Legacy'}{student.academicProgram ? ` · ${student.academicProgram}` : ''}</td><td>{student.academicLevel === 'SCHOOL' ? `Class ${student.classGrade}` : student.course || '—'}</td><td>{student.academicLevel === 'SCHOOL' ? `Section ${student.section || '—'}` : student.department || '—'}</td><td>{student.academicYear || '—'}</td><td>{student.email}</td></tr>)}{!loading && !error && students.length === 0 && <tr><td className="empty-state" colSpan="7">No students match these filters.</td></tr>}{loading && <tr><td className="empty-state" colSpan="7">Loading students…</td></tr>}</tbody></table></div>
  </section>;
}
