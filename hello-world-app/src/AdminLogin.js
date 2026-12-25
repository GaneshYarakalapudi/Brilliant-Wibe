import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { loginAdmin } from './AuthService';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await loginAdmin(email, password);
      navigate('/admin');
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Admin sign in failed. Check your email and password.');
    }
  };

  return <div className="auth-layout"><section className="auth-card auth-card-login">
    <div className="auth-card-heading"><span className="auth-kicker">Brilliant Wibe administration</span><h2>Admin Login</h2><p>Sign in with your administrator account.</p></div>
    {error && <p className="alert" role="alert">{error}</p>}
    <form className="auth-form" onSubmit={submit}>
      <label>Email<input autoComplete="username" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label>Password<input autoComplete="current-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      <button className="button button-primary auth-submit" type="submit">Sign In</button>
    </form>
    <div className="admin-login-links"><p>First administrator? <Link to="/admin/setup">Create admin account</Link></p><p><Link to="/login">Student login</Link></p></div>
    <p className="admin-setup-hint">First-admin setup is available only until the first administrator account is created. Additional admin accounts require an admin login.</p>
  </section></div>;
}
