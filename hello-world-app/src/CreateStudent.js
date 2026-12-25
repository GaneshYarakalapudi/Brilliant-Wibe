import { useState } from 'react';
import { insertStudent } from './StudentService';
import { useNavigate } from 'react-router';
export function CreateStudent() {
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [student, setStudent] = useState({
        firstname: '',
        marks: 0,

    });

    const handleChange = (e) => {
        setStudent({...student, [e.target.name]:e.target.value});
    };

    const save = async (event) => {
       event.preventDefault();
       try {
           setError("");
           await insertStudent(student);
           navigate("/get");
       } catch (requestError) {
           setError("Unable to save the student. Make sure the backend is running.");
       }
    };
    return (
        <section className="panel form-panel">
            <div className="panel-heading">
                <div>
                    <p className="section-kicker">New record</p>
                    <h2>Add a student</h2>
                    <p className="panel-description">Enter the student details below to create a record.</p>
                </div>
                <span className="panel-icon" aria-hidden="true">+</span>
            </div>
            {error && <p className="alert" role="alert">{error}</p>}
            <form className="student-form" onSubmit={save}>
                <div className="form-field">
                    <label htmlFor="firstname">First name</label>
                    <input
                        id="firstname"
                        type="text"
                        name="firstname"
                        placeholder="e.g. Alex Morgan"
                        value={student.firstname}
                        onChange={handleChange}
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
                        placeholder="Enter marks"
                        min="0"
                        step="1"
                        value={student.marks}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="form-actions">
                    <button className="button button-primary" type="submit">Save student</button>
                    <button className="button button-secondary" type="button" onClick={() => navigate("/get")}>
                        View student list
                    </button>
                </div>
            </form>
        </section>
    );
}

export default CreateStudent;
