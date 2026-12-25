import { cleanup, render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./CreateStudent', () => () => null);
jest.mock('./GetStudents', () => () => null);
jest.mock('./EditStudent', () => () => null);
jest.mock('./AskAI', () => () => null);
jest.mock('./NotesManagement', () => () => null);
jest.mock('./StudyMaterials', () => () => null);
jest.mock('./AcademicStudents', () => () => null);
jest.mock('./AcademicManagement', () => () => null);
jest.mock('./StudentAcademic', () => () => null);

jest.mock('./AuthService', () => ({
  __esModule: true,
  default: { get: jest.fn(() => Promise.resolve({ data: [] })), post: jest.fn(() => Promise.resolve({ data: [] })), put: jest.fn(() => Promise.resolve({ data: [] })), delete: jest.fn(() => Promise.resolve({ data: [] })) },
  isLoggedIn: () => Boolean(globalThis.localStorage.getItem('studenthub_token')),
  role: () => globalThis.localStorage.getItem('studenthub_role'),
  logout: jest.fn(),
  login: jest.fn(),
  registerStudent: jest.fn(),
  loginAdmin: jest.fn(),
  registerAdmin: jest.fn(),
}));

const publicRoutes = [
  ['/', 'Learning and progress, in one place.'],
  ['/login', 'Student Login'],
  ['/register', 'Student Registration'],
  ['/admin-login', 'Admin Login'],
  ['/admin/setup', 'Create the first admin'],
];

const studentRoutes = [
  ['/dashboard', 'Student dashboard'],
  ['/dashboard/marks', 'My marks'],
  ['/dashboard/attendance', 'My attendance'],
  ['/dashboard/notes', 'Study notes'],
  ['/ask-ai', 'AI Assistant'],
];

const adminRoutes = [
  ['/admin', 'Admin dashboard'],
  ['/admin/students', 'Student roster'],
  ['/admin/academic', 'Marks and attendance'],
  ['/admin/notes', 'Study notes'],
  ['/admin/register-student', 'Register student'],
  ['/admin-register', 'Register administrator'],
  ['/get', 'Student records'],
  ['/edit/1', 'Edit student'],
];

function checkRoute(path, title, userRole) {
  cleanup();
  require('./AuthService').default.get.mockImplementation(() => Promise.resolve({ data: [] }));
  localStorage.clear();
  if (userRole) {
    localStorage.setItem('studenthub_token', 'test-token');
    localStorage.setItem('studenthub_role', userRole);
  }
  window.history.replaceState({}, '', path);
  render(<App />);
  expect(screen.getAllByRole('heading', { name: title }).length).toBeGreaterThan(0);
}

test('public entry and authentication routes render', () => {
  publicRoutes.forEach(([path, title]) => checkRoute(path, title));
});

test('student portal routes render for a student session', () => {
  studentRoutes.forEach(([path, title]) => checkRoute(path, title, 'STUDENT'));
});

test('admin management routes render for an administrator session', () => {
  adminRoutes.forEach(([path, title]) => checkRoute(path, title, 'ADMIN'));
});

test('role guards send the wrong role to its sign-in page', () => {
  checkRoute('/admin/students', 'Admin Login', 'STUDENT');
  checkRoute('/dashboard', 'Student Login', 'ADMIN');
});
