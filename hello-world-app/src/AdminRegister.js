import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { isLoggedIn, registerAdmin, role } from './AuthService';

export default function AdminRegister() {
  const [values, setValues] = useState({ name: '', email: '', employeeId: '', phone: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const initialSetup = window.location.pathname === '/admin/setup' || new URLSearchParams(window.location.search).has('setup');
  const authorizedAdmin = isLoggedIn() && role() === 'ADMIN';

  const update = (event) => setValues({ ...values, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (values.password !== values.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      const registration = initialSetup
        ? { name: values.name, email: values.email, password: values.password, confirmPassword: values.confirmPassword }
        : values;
      await registerAdmin(registration, initialSetup);
      setSuccess('Administrator account created. Redirecting to admin login…');
      window.setTimeout(() => navigate('/admin-login'), 900);
    } catch (requestError) {
      setError(requestError.response?.data?.error || requestError.response?.data?.message || 'Registration failed. Check the details and try again.');
    }
  };

  if (!initialSetup && !authorizedAdmin) {
    return <div className="auth-layout"><section className="auth-card"><div className="auth-card-heading"><span className="auth-kicker">Restricted access</span><h2>Admin registration</h2><p>Only a signed-in administrator can create another administrator account.</p></div><Link className="button button-primary auth-submit" to="/admin-login">Continue to admin login</Link></section></div>;
  }

  const initialFields = [
    ['name', 'Admin name', 'text', 'name'],
    ['email', 'Email', 'email', 'email'],
    ['password', 'Password (8 characters minimum)', 'password', 'new-password'],
    ['confirmPassword', 'Confirm password', 'password', 'new-password'],
  ];
  const adminFields = [
    ['name', 'Admin name', 'text', 'name'],
    ['email', 'Email', 'email', 'email'],
    ['employeeId', 'Employee ID', 'text', 'organization'],
    ['phone', 'Phone number', 'tel', 'tel'],
    ['password', 'Password', 'password', 'new-password'],
    ['confirmPassword', 'Confirm password', 'password', 'new-password'],
  ];

  return <div className="auth-layout"><section className="auth-card auth-card-register">
    <div className="auth-card-heading"><span className="auth-kicker">{initialSetup ? 'First-time setup' : 'Administrator accounts'}</span><h2>{initialSetup ? 'Create the first admin' : 'Register an administrator'}</h2><p>{initialSetup ? 'Create the initial Brilliant Wibe administrator account. After signing in, use Register admin to add more administrators. This public setup closes after the first account.' : 'Create an administrator account with access to Brilliant Wibe management tools.'}</p></div>
    {error && <p className="alert" role="alert">{error}</p>}
    {success && <p className="success-message" role="status">{success}</p>}
    <form className="auth-form auth-form-grid" onSubmit={submit}>
      {(initialSetup ? initialFields : adminFields).map(([name, label, type, autoComplete]) => <label key={name}>{label}<input autoComplete={autoComplete} required type={type} name={name} value={values[name]} onChange={update} minLength={name.includes('password') ? 8 : undefined} /></label>)}
      <button className="button button-primary auth-submit" type="submit">{initialSetup ? 'Create initial admin' : 'Create admin account'}</button>
    </form>
    <p className="auth-switch"><Link to="/admin-login">Back to admin login</Link></p>
  </section></div>;
}
