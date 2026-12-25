import { useCallback, useEffect, useMemo, useState } from 'react';
import { downloadNote, getNotes } from './NotesService';

export default function StudyMaterials() {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('');
  const [semester, setSemester] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getNotes();
      setRows(Array.isArray(data) ? data : []);
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.detail || requestError.response?.data?.error || 'Unable to load study materials. Please sign in again and retry.');
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const list = useMemo(() => rows.filter((note) =>
    `${note.title || ''} ${note.subject || ''} ${note.description || ''}`.toLowerCase().includes(query.toLowerCase()) &&
    (!subject || note.subject === subject) &&
    (!semester || String(note.semester) === semester)
  ), [rows, query, subject, semester]);
  const subjects = [...new Set(rows.map((note) => note.subject).filter(Boolean))].sort();
  const semesters = [...new Set(rows.map((note) => note.semester).filter((value) => value !== null && value !== undefined).map(String))].sort((a, b) => Number(a) - Number(b));

  return <section className="materials-panel">
    <div className="materials-heading"><div><span className="section-kicker">Resources</span><h2>Study materials</h2><p>Notes matched to your class or college course.</p></div><span className="materials-count">{loading ? 'Loading…' : `${list.length} ${list.length === 1 ? 'resource' : 'resources'}`}</span></div>
    {error && <p className="alert" role="alert">{error}</p>}
    <div className="note-filters">
      <label className="notes-search"><span aria-hidden="true">⌕</span><input aria-label="Search notes" placeholder="Search title, subject, or description" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <select aria-label="Filter subject" value={subject} onChange={(event) => setSubject(event.target.value)}><option value="">All subjects</option>{subjects.map((value) => <option key={value} value={value}>{value}</option>)}</select>
      {semesters.length > 0 && <select aria-label="Filter semester" value={semester} onChange={(event) => setSemester(event.target.value)}><option value="">All semesters</option>{semesters.map((value) => <option key={value} value={value}>Semester {value}</option>)}</select>}
    </div>
    <div className="note-cards">
      {list.map((note) => <article className="note-card" key={note.id}>
        <div className="note-card-top"><span className="note-file-icon" aria-hidden="true">▤</span><span className="note-subject">{note.subject || 'Study resource'}</span><span className="note-file-type">{note.fileType || 'FILE'}</span></div>
        <h3>{note.title}</h3>
        <p className="note-meta">{note.academicLevel === 'SCHOOL' ? `Class ${note.targetClass || 'ALL'} · Section ${note.targetSection || 'ALL'}` : `${note.course && note.course !== 'ALL' ? `${note.course} · ` : ''}${note.department && note.department !== 'ALL' ? `${note.department} · ` : ''}${note.semester ? `Semester ${note.semester}` : 'All semesters'}`}</p>
        {note.academicYear && note.academicYear !== 'ALL' && <p className="note-meta">Academic year {note.academicYear}</p>}
        {note.description && <p className="note-description">{note.description}</p>}
        <div className="note-card-footer"><small>Uploaded {note.uploadedAt ? new Date(note.uploadedAt).toLocaleDateString() : 'recently'}</small><button className="button button-secondary button-small" type="button" onClick={() => downloadNote(note).catch((requestError) => setError(requestError.response?.data?.detail || 'Download failed.'))}>Download <span aria-hidden="true">↓</span></button></div>
      </article>)}
      {!loading && !error && !list.length && <div className="materials-empty"><span aria-hidden="true">▤</span><h3>No materials available for your class yet</h3><p>When an administrator uploads notes for your class or course, they will appear here.</p></div>}
    </div>
  </section>;
}
