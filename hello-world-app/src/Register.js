import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { registerStudent } from './AuthService';

const initial = {
  name: '', rollNumber: '', email: '', phone: '', academicLevel: 'SCHOOL', academicProgram: 'Primary School',
  schoolName: '', classGrade: '1', section: '', board: '', collegeName: '', course: '', department: '',
  yearOfStudy: '1', semester: '1', academicYear: '', password: '', confirmPassword: '',
};
const schoolStages = ['Primary School', 'Middle School', 'Secondary School', 'Higher Secondary'];
const collegePrograms = ['Diploma', 'Undergraduate', 'Postgraduate'];

export default function Register({ adminMode = false }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const school = values.academicLevel === 'SCHOOL';
  const update = (event) => {
    const { name, value } = event.target;
    const next = { ...values, [name]: value };
    if (name === 'academicLevel') {
      next.academicProgram = value === 'SCHOOL' ? 'Primary School' : 'Diploma';
    }
    if (name === 'classGrade') {
      const grade = Number(value);
      next.academicProgram = grade <= 5 ? 'Primary School' : grade <= 8 ? 'Middle School' : grade <= 10 ? 'Secondary School' : 'Higher Secondary';
    }
    setValues(next);
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (values.password !== values.confirmPassword) return setError('Passwords do not match.');
    try {
      await registerStudent(values);
      if (adminMode) {
        setError('Student account created successfully.');
        setValues(initial);
      } else {
        navigate('/login');
      }
    } catch (requestError) {
      setError(requestError.response?.data?.error || requestError.response?.data?.message || 'Registration failed. Check the details and try again.');
    }
  };

  const textField = (name, label, type = 'text', extra = {}) => <label key={name}>{label}<input required type={type} name={name} value={values[name]} onChange={update} {...extra} /></label>;
  const selectField = (name, label, options) => <label key={name}>{label}<select required name={name} value={values[name]} onChange={update}>{options.map(([value, title]) => <option key={value} value={value}>{title}</option>)}</select></label>;

  return <div className="auth-layout"><section className="auth-card auth-card-register">
    <div className="auth-card-heading"><span className="auth-kicker">{adminMode ? 'Student management' : 'Join Brilliant Wibe'}</span><h2>{adminMode ? 'Register a student' : 'Student Registration'}</h2><p>Choose the academic level to capture the correct school or college profile.</p></div>
    {error && <p className={error.includes('successfully') ? 'success-message' : 'alert'} role="status">{error}</p>}
    <form className="auth-form auth-form-grid" onSubmit={submit}>
      {selectField('academicLevel', 'Academic level', [['SCHOOL', 'School'], ['COLLEGE', 'College']])}
      {selectField('academicProgram', school ? 'School category' : 'College program', (school ? schoolStages : collegePrograms).map((v) => [v, v]))}
      {textField('name', 'Student name')}
      {textField('rollNumber', 'Roll number')}
      {textField('email', 'Email', 'email', { autoComplete: 'email' })}
      {textField('phone', 'Phone number', 'tel')}
      {school ? <>
        {textField('schoolName', 'School name')}
        {selectField('classGrade', 'Class / Grade', Array.from({ length: 12 }, (_, index) => [String(index + 1), `Class ${index + 1}`]))}
        {textField('section', 'Section')}
        {textField('board', 'Board')}
        {textField('academicYear', 'Academic year', 'text', { placeholder: '2026–2027' })}
      </> : <>
        {textField('collegeName', 'College name')}
        {textField('course', 'Course')}
        {textField('department', 'Department')}
        {textField('yearOfStudy', 'Year of study', 'number', { min: 1 })}
        {textField('semester', 'Semester', 'number', { min: 1, max: 12 })}
        {textField('academicYear', 'Academic year', 'text', { placeholder: '2026–2027' })}
      </>}
      {textField('password', 'Password (8 characters minimum)', 'password', { autoComplete: 'new-password', minLength: 8 })}
      {textField('confirmPassword', 'Confirm password', 'password', { autoComplete: 'new-password', minLength: 8 })}
      <button className="button button-primary auth-submit" type="submit">{adminMode ? 'Register student' : 'Create Account'}</button>
    </form>
    {!adminMode && <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>}
  </section></div>;
}
