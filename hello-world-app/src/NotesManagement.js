import { useCallback, useEffect, useState } from 'react';
import { deleteNote, getNotes, uploadNote, updateNote } from './NotesService';
import ConfirmModal from './ConfirmModal';

const blank = {
  title: '', subject: '', academicLevel: 'SCHOOL', targetClass: 'ALL', targetSection: 'ALL',
  academicYear: 'ALL', course: '', department: 'ALL', semester: '', description: '', file: null,
};

export default function NotesManagement() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try { setRows((await getNotes()).data); setError(''); }
    catch (requestError) { setError(requestError.response?.data?.detail || 'Unable to load notes.'); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const set = (event) => setForm({ ...form, [event.target.name]: event.target.name === 'file' ? event.target.files[0] : event.target.value });
  const payload = () => {
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => { if (value !== null && value !== '') data.append(key, value); });
    return data;
  };

  const submit = (event) => {
    event.preventDefault();
    setError(''); setMessage('');
    setConfirm({
      kind: 'update', title: editing ? 'Confirm Update?' : 'Confirm Upload?',
      message: editing ? `Update “${editing.title}”?` : 'Save this study note with the selected academic audience?',
      run: async () => {
        setBusy(true);
        try {
          if (editing) await updateNote(editing.id, payload()); else await uploadNote(payload());
          setMessage(editing ? 'Note updated successfully.' : 'Note uploaded successfully.');
          setEditing(null); setForm(blank); await load();
        } catch (requestError) {
          setError(requestError.response?.data?.detail || requestError.response?.data?.error || 'Unable to save note.');
        } finally { setBusy(false); setConfirm(null); }
      },
    });
  };

  const edit = (note) => {
    setEditing(note);
    setForm({
      title: note.title || '', subject: note.subject || '', academicLevel: note.academicLevel || 'COLLEGE',
      targetClass: note.targetClass || 'ALL', targetSection: note.targetSection || 'ALL',
      academicYear: note.academicYear || 'ALL', course: note.course || '', department: note.department || 'ALL',
      semester: note.semester ? String(note.semester) : '', description: note.description || '', file: null,
    });
  };

  const askDelete = (note) => setConfirm({
    kind: 'delete', title: 'Confirm Delete?', message: `Delete “${note.title}”? This cannot be undone.`,
    run: async () => {
      setBusy(true);
      try { await deleteNote(note.id); setMessage('Note deleted successfully.'); await load(); }
      catch (requestError) { setError(requestError.response?.data?.detail || 'Unable to delete note.'); }
      finally { setBusy(false); setConfirm(null); }
    },
  });

  const textInput = (name, label, type = 'text', required = false, props = {}) => <label key={name}>{label}<input name={name} type={type} value={form[name]} onChange={set} required={required} {...props} /></label>;
  const selectInput = (name, label, values) => <label key={name}>{label}<select name={name} value={form[name]} onChange={set}>{values.map(([value, title]) => <option key={value} value={value}>{title}</option>)}</select></label>;

  return <section className="panel table-panel notes-admin-panel">
    <div className="table-heading"><div><h2>Study notes management</h2><p>Upload notes and target the right school or college students.</p></div><span className="student-count">{rows.length} notes</span></div>
    {message && <p className="success-message notes-message">{message}</p>}
    {error && <p className="alert notes-message" role="alert">{error}</p>}
    <form className="note-form" onSubmit={submit}>
      <h3>{editing ? 'Update note' : 'Upload a note'}</h3>
      {textInput('title', 'Title', 'text', true)}
      {textInput('subject', 'Subject', 'text', true)}
      {selectInput('academicLevel', 'Audience', [['SCHOOL', 'School'], ['COLLEGE', 'College']])}
      {form.academicLevel === 'SCHOOL' ? <>
        {selectInput('targetClass', 'Class / Grade', [['ALL', 'All classes'], ...Array.from({ length: 12 }, (_, i) => [String(i + 1), `Class ${i + 1}`])])}
        {textInput('targetSection', 'Section (ALL for every section)', 'text', true)}
      </> : <>
        {textInput('course', 'Course (ALL for every course)', 'text', true)}
        {textInput('department', 'Department (ALL for every department)', 'text', true)}
        {textInput('semester', 'Semester (blank for all semesters)', 'number', false, { min: 1, max: 12 })}
      </>}
      {textInput('academicYear', 'Academic year (ALL for every year)', 'text', true)}
      {textInput('description', 'Description')}
      <label>File (PDF, DOC, DOCX, PPT, PPTX)<input type="file" name="file" accept=".pdf,.doc,.docx,.ppt,.pptx" required={!editing} onChange={set} /></label>
      <div className="form-actions"><button className="button button-primary" type="submit">{editing ? 'Save changes' : 'Upload note'}</button>{editing && <button type="button" className="button button-secondary" onClick={() => { setEditing(null); setForm(blank); }}>Cancel edit</button>}</div>
    </form>
    <div className="table-wrap"><table className="student-table"><thead><tr><th>Title</th><th>Subject</th><th>Academic audience</th><th>Semester / class</th><th>File</th><th>Uploaded</th><th>Actions</th></tr></thead><tbody>
      {rows.map((note) => <tr key={note.id}><td>{note.title}</td><td>{note.subject}</td><td>{note.academicLevel || 'College'} · {note.academicLevel === 'SCHOOL' ? `Class ${note.targetClass || 'ALL'} / ${note.targetSection || 'ALL'}` : `${note.course || 'ALL'} / ${note.department || 'ALL'}`}</td><td>{note.academicLevel === 'SCHOOL' ? note.academicYear || 'ALL years' : `Semester ${note.semester || 'ALL'}`}</td><td>{note.fileName}</td><td>{new Date(note.uploadedAt).toLocaleDateString()}</td><td><button className="button button-secondary button-small" type="button" onClick={() => edit(note)}>Edit</button> <button className="button button-danger button-small" type="button" onClick={() => askDelete(note)}>Delete</button></td></tr>)}
      {!rows.length && <tr><td className="empty-state" colSpan="7">No notes uploaded yet.</td></tr>}
    </tbody></table></div>
    <ConfirmModal open={!!confirm} kind={confirm?.kind} title={confirm?.title} message={confirm?.message} busy={busy} onCancel={() => setConfirm(null)} onConfirm={() => confirm?.run()} />
  </section>;
}
