
import api from './AuthService';

const API_URL = "http://localhost:9060/student";

export const insertStudent = student => api.post(`${API_URL}/create`, student);
export const getStudents = () => api.get(`${API_URL}/get`);
export const deleteStudentById = id => api.delete(`${API_URL}/delete/${id}`);
export const getStudentById = id => api.get(`${API_URL}/get/${id}`);
export const updateStudentById = (id,student) => api.put(`${API_URL}/update/${id}`, student);
