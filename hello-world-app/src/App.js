import './App.css';
import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Link, NavLink, Route, Routes, Navigate, useLocation } from 'react-router';

import CreateStudent from './CreateStudent';
import GetStudents from './GetStudents';
import EditStudent from './EditStudent';
import AskAI from './AskAI';
import Login from './Login';
import Register from './Register';
import AdminLogin from './AdminLogin';
import AdminRegister from './AdminRegister';
import NotesManagement from './NotesManagement';
import StudyMaterials from './StudyMaterials';
import AcademicStudents from './AcademicStudents';
import AcademicManagement from './AcademicManagement';
import StudentAcademic from './StudentAcademic';
import api, { isLoggedIn, role, logout } from './AuthService';

function Guard({ children, admin = false }) {
  const allowed = isLoggedIn() && (admin ? role() === 'ADMIN' : role() === 'STUDENT');
  return allowed ? children : <Navigate to={admin ? '/admin-login' : '/login'} replace />;
}

function Brand({ compact = false }) {
  return <Link className={`brand${compact ? ' brand-compact' : ''}`} to="/" aria-label="Brilliant Wibe home">
    <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M3 9.2 12 4l9 5.2L12 14 3 9.2Z"/><path d="M6.5 11.3v4.1c3.4 2.6 7.6 2.6 11 0v-4.1L12 14.5l-5.5-3.2Z"/><path d="M20.5 10v5"/></svg></span>
    <span className="brand-name">Brilliant <span>Wibe</span></span>
  </Link>;
}

function PortalHome() {
  return <div className="portal-home">
    <div className="portal-intro"><span className="eyebrow">Brilliant Wibe Student Management System</span><h1>Learning and progress, in one place.</h1><p>Choose your portal to access the tools and information you need.</p></div>
    <div className="portal-grid">
      <section className="portal-card"><span className="portal-icon">S</span><span className="section-kicker">For students</span><h2>Student Portal</h2><p>View academic progress, attendance, class notes and learning support.</p><div className="portal-actions"><Link className="button button-primary" to="/login">Student login</Link><Link className="button button-secondary" to="/register">Create student account</Link></div></section>
      <section className="portal-card"><span className="portal-icon">A</span><span className="section-kicker">For administrators</span><h2>Admin Portal</h2><p>Manage student records, marks, attendance and study materials.</p><div className="portal-actions"><Link className="button button-primary" to="/admin-login">Admin login</Link><Link className="portal-setup-link" to="/admin/setup">Set up the first administrator<span>Available until the first admin is registered</span></Link></div></section>
    </div>
  </div>;
}

function Dashboard() {
  const [profile, setProfile] = useState(null);
  useEffect(() => { api.get('/auth/me').then(({ data }) => setProfile(data)).catch(() => {}); }, []);
  const details = profile?.academicLevel === 'SCHOOL'
    ? [['School', profile.schoolName], ['Class', profile.classGrade ? `Class ${profile.classGrade}` : null], ['Section', profile.section], ['Board', profile.board], ['Academic year', profile.academicYear]]
    : profile?.academicLevel === 'COLLEGE'
      ? [['College', profile.collegeName], ['Course', profile.course], ['Department', profile.department], ['Year', profile.yearOfStudy], ['Semester', profile.semester], ['Academic year', profile.academicYear]] : [];
  const name = profile?.name || localStorage.getItem('studenthub_name') || 'Student';
  return <>
    <section className="dashboard-card"><div className="dashboard-welcome"><div><span className="section-kicker">Student overview</span><h2>Welcome, {name}</h2><p>Your profile, academic records and learning resources.</p></div><div className="dashboard-avatar" aria-hidden="true">{name.charAt(0).toUpperCase()}</div></div>
      {details.length > 0 && <dl className="academic-summary">{details.filter(([, value]) => value !== null && value !== undefined && value !== '').map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      <div className="dashboard-quicklinks"><Link className="quicklink-card" to="/dashboard/marks"><span className="quicklink-icon">M</span><span><strong>Marks</strong><small>Review your subject results</small></span><span className="quicklink-arrow">›</span></Link><Link className="quicklink-card" to="/dashboard/attendance"><span className="quicklink-icon">A</span><span><strong>Attendance</strong><small>Check your attendance record</small></span><span className="quicklink-arrow">›</span></Link><Link className="quicklink-card" to="/dashboard/notes"><span className="quicklink-icon">N</span><span><strong>Study notes</strong><small>Browse notes for your class or course</small></span><span className="quicklink-arrow">›</span></Link><Link className="quicklink-card" to="/ask-ai"><span className="quicklink-icon">AI</span><span><strong>AI Assistant</strong><small>Get help with your studies</small></span><span className="quicklink-arrow">›</span></Link></div>
    </section>
    <div className="student-dashboard"><StudentAcademic kind="marks"/><StudentAcademic kind="attendance"/><StudyMaterials/></div>
  </>;
}

function App() { return <Router><AppRoutes /></Router>; }

function AppRoutes() {
  const location = useLocation();
  const currentRole = isLoggedIn() ? role() : null;
  const isHome = location.pathname === '/';
  const authenticated = Boolean(currentRole);
  const headings = {
    '/dashboard': ['Student dashboard', 'Your learning overview and academic records.'],
    '/dashboard/marks': ['My marks', 'Review your subject results and semester scores.'],
    '/dashboard/attendance': ['My attendance', 'Review your attendance record.'],
    '/dashboard/notes': ['Study notes', 'Find materials shared for your class or course.'],
    '/ask-ai': ['AI Assistant', 'Ask a question and work through ideas step by step.'],
    '/admin': ['Admin dashboard', 'Manage student records and academic operations.'],
    '/admin/students': ['Student roster', 'Search and manage student profiles.'],
    '/admin/academic': ['Marks and attendance', 'Record and update student academic activity.'],
    '/admin/notes': ['Study notes', 'Upload and manage learning materials.'],
    '/admin/register-student': ['Register student', 'Create a student account and academic profile.'],
    '/admin-register': ['Register administrator', 'Manage administrator access.'],
    '/get': ['Student records', 'View and update student records.'],
  };
  const heading = headings[location.pathname] || (location.pathname.startsWith('/edit/') ? ['Edit student', 'Update the selected student record.'] : null);
  const links = currentRole === 'ADMIN'
    ? [['/admin', 'Overview', '⌂'], ['/admin/students', 'Students', 'S'], ['/admin/academic', 'Marks & attendance', 'M'], ['/admin/notes', 'Study notes', 'N'], ['/admin/register-student', 'Register student', '+'], ['/admin-register', 'Register admin', 'A']]
    : [['/dashboard', 'Overview', '⌂'], ['/dashboard/marks', 'My marks', 'M'], ['/dashboard/attendance', 'Attendance', 'A'], ['/dashboard/notes', 'Study notes', 'N'], ['/ask-ai', 'AI Assistant', 'AI']];

  return <div className={`app-shell${authenticated ? ' app-shell-authenticated' : ''}`}>
    {authenticated ? <aside className="app-sidebar"><Brand compact/><div className="sidebar-caption">{currentRole === 'ADMIN' ? 'ADMINISTRATION' : 'STUDENT PORTAL'}</div><nav className="sidebar-nav" aria-label="Workspace navigation">{links.map(([to, label, icon]) => <NavLink key={to} to={to} end={to === '/admin' || to === '/dashboard'} className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`}><span className="sidebar-link-icon" aria-hidden="true">{icon}</span><span>{label}</span></NavLink>)}</nav><div className="sidebar-bottom"><div className="sidebar-role"><span className="sidebar-user-icon">{currentRole === 'ADMIN' ? 'A' : 'S'}</span><span><strong>{currentRole === 'ADMIN' ? 'Administrator' : 'Student'}</strong><small>Brilliant Wibe</small></span></div><button className="sidebar-logout" onClick={() => { logout(); window.location.href = '/'; }}>Log out</button></div></aside> : <header className="public-header"><Brand/><nav className="main-nav" aria-label="Main navigation">{!currentRole && <><NavLink className="nav-link" to="/login">Student login</NavLink><NavLink className="nav-link" to="/admin-login">Admin login</NavLink></>}{isLoggedIn() && <button className="nav-link" onClick={() => { logout(); window.location.href = '/'; }}>Log out</button>}</nav></header>}
    <div className="app-main-column"><header className="workspace-topbar"><span>{authenticated ? (currentRole === 'ADMIN' ? 'Administration' : 'Student portal') : <span className="topbar-brand">Brilliant Wibe</span>}</span>{authenticated && <span className="topbar-status">{currentRole === 'ADMIN' ? 'Admin workspace' : 'Student workspace'}</span>}</header>
      <main className={`main-content${isHome ? ' main-content-home' : ''}`}>
        {heading && <div className="page-heading"><p className="eyebrow">{currentRole === 'ADMIN' ? 'Administration' : 'Student portal'}</p><h1>{heading[0]}</h1><p>{heading[1]}</p></div>}
        <Routes>
          <Route path="/" element={isLoggedIn() ? <Navigate to={role() === 'ADMIN' ? '/admin' : '/dashboard'} replace/> : <PortalHome/>}/>
          <Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/>
          <Route path="/admin-login" element={<AdminLogin/>}/><Route path="/admin-register" element={<AdminRegister/>}/><Route path="/admin/setup" element={<AdminRegister/>}/>
          <Route path="/admin" element={<Guard admin><><CreateStudent/><GetStudents/><AcademicManagement/><NotesManagement/></></Guard>}/>
          <Route path="/admin/students" element={<Guard admin><AcademicStudents/></Guard>}/>
          <Route path="/admin/academic" element={<Guard admin><AcademicManagement/></Guard>}/>
          <Route path="/admin/notes" element={<Guard admin><NotesManagement/></Guard>}/>
          <Route path="/admin/register-student" element={<Guard admin><Register adminMode/></Guard>}/>
          <Route path="/get" element={<Guard admin><GetStudents/></Guard>}/><Route path="/edit/:id" element={<Guard admin><EditStudent/></Guard>}/>
          <Route path="/dashboard" element={<Guard><Dashboard/></Guard>}/>
          <Route path="/dashboard/marks" element={<Guard><StudentAcademic kind="marks"/></Guard>}/>
          <Route path="/dashboard/attendance" element={<Guard><StudentAcademic kind="attendance"/></Guard>}/>
          <Route path="/dashboard/notes" element={<Guard><StudyMaterials/></Guard>}/>
          <Route path="/ask-ai" element={<Guard><AskAI/></Guard>}/>
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
      </main>
      {!authenticated && <footer className="app-footer">Brilliant Wibe Student Management System</footer>}
    </div>
  </div>;
}

export default App;
