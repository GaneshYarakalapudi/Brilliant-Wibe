import { useCallback, useEffect, useState } from "react";
import { deleteStudentById, getStudents } from "./StudentService";
import { useNavigate } from "react-router";
import ConfirmModal from './ConfirmModal';

function GetStudents() {
    const [students , setStudents]=useState([]);
    const [error, setError] = useState("");
    const navigate=useNavigate();
    const [pending,setPending]=useState(null);const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');
    const loadData = useCallback(async()=>{
        try {
            setError("");
            const result= await getStudents();
            setStudents(Array.isArray(result.data) ? result.data : []);
        } catch (requestError) {
            setStudents([]);
            setError("Unable to load students. Make sure the backend is running on http://localhost:9060.");
        }
    }, []);

    useEffect(()=>{
        loadData();
    }, [loadData]);

    const deleteStudent=async()=>{setBusy(true);try{await deleteStudentById(pending.id);setMessage('Record deleted successfully!');await loadData();}catch{setError('Unable to delete the student.');}finally{setBusy(false);setPending(null);}};
    return (
        <section className="panel table-panel">
            <div className="table-heading">
                <div>
                    <h2>Student records</h2>
                    <p>View and manage your students.</p>
                </div>
                <span className="student-count" aria-label={`${students.length} students`}>{students.length}</span>
            </div>
            {error && <p className="alert table-alert" role="alert">{error}</p>}
            {message && <p className="success-message" role="status">{message}</p>}
            <div className="table-wrap">
                <table className="student-table">
                    <thead>
                        <tr>
                            <th scope="col">ID</th>
                            <th scope="col">First name</th>
                            <th scope="col">Marks</th>
                            <th scope="col">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.length === 0 ? (
                            <tr>
                                <td className="empty-state" colSpan="4">No student records yet. Add a student to get started.</td>
                            </tr>
                        ) : students.map((student) => (
                            <tr key={student.id}>
                                <td className="student-id">{student.id}</td>
                                <td className="student-name">{student.firstname}</td>
                                <td><span className="marks-value">{student.marks}</span></td>
                                <td>
                                    <div className="actions-cell">
                                        <button className="button button-secondary button-small" type="button"
                                            onClick={() => navigate(`/edit/${student.id}`)}>Edit</button>
                                        <button className="button button-danger button-small" type="button"
                                            onClick={() => setPending(student)}>Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <ConfirmModal open={!!pending} kind="delete" message={`Are you sure you want to delete ${pending?.firstname}? This action cannot be undone.`} busy={busy} onCancel={()=>setPending(null)} onConfirm={deleteStudent}/>
        </section>
    );
}

export default GetStudents;
