import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { getStudentById, updateStudentById } from "./StudentService";
import ConfirmModal from './ConfirmModal';
function EditStudent(){
    const {id} = useParams();
    const [student,setStudent]=useState({});
    const [error,setError]=useState("");
    const [confirm,setConfirm]=useState(false);const [busy,setBusy]=useState(false);const [success,setSuccess]=useState('');

    const navigate = useNavigate();

    const loadData = useCallback(async()=>{
      try {
          setError("");
          const result = await getStudentById(id);
          setStudent(result.data);
      } catch (requestError) {
          setError("Unable to load the student. Make sure the backend is running.");
      }
    }, [id]);

    useEffect(()=>{
        loadData();
    }, [loadData]);

    const handleChanage=(e)=>{
        setStudent({...student,[e.target.name]:e.target.value});
    };
    const update= async()=>{setBusy(true);
       try {
           setError("");
           await updateStudentById(id,student);
           setSuccess('Student details updated successfully!');
           navigate("/get");
       } catch (requestError) {
           setError("Unable to update the student. Make sure the backend is running.");
       } finally {setBusy(false);setConfirm(false);}


    };


    return(
        <section className="panel form-panel">
            <div className="panel-heading">
                <div>
                    <p className="section-kicker">Update record</p>
                    <h2>Edit student</h2>
                    <p className="panel-description">Change the student details and save your updates.</p>
                </div>
                <span className="panel-icon" aria-hidden="true">✎</span>
            </div>
            {error && <p className="alert" role="alert">{error}</p>}
            {success && <p className="success-message">{success}</p>}
            <form className="student-form" onSubmit={(event) => { event.preventDefault(); setConfirm(true); }}>
                <div className="form-field">
                    <label htmlFor="student-id">Student ID</label>
                    <input id="student-id" type="text" value={student.id ?? id} readOnly />
                </div>
                <div className="form-field">
                    <label htmlFor="firstname">First name</label>
                    <input
                        id="firstname"
                        type="text"
                        name="firstname"
                        value={student.firstname ?? ""}
                        onChange={handleChanage}
                        autoComplete="given-name"
                        required
                    />
                </div>
                <div className="form-field">
                    <label htmlFor="marks">Marks</label>
                    <input
                        id="marks"
                        type="number"
                        name="marks"
                        min="0"
                        step="1"
                        value={student.marks ?? ""}
                        onChange={handleChanage}
                        required
                    />
                </div>
                <div className="form-actions">
                    <button className="button button-primary" type="submit">Save changes</button>
                    <button className="button button-secondary" type="button" onClick={() => navigate("/get")}>
                        Cancel
                    </button>
                </div>
            </form>
            <ConfirmModal open={confirm} kind="update" message={`Are you sure you want to update ${student.firstname||'this student'} information?`} busy={busy} onCancel={()=>setConfirm(false)} onConfirm={update}/>
        </section>
    );
}
export default EditStudent;
