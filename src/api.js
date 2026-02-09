const API_URL = 'http://localhost:5000/api';

export const api = {
  // Auth
  registerTeacher: async (data) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error((await res.json()).message);
    return res.json();
  },
  loginTeacher: async (data) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error((await res.json()).message);
    return res.json();
  },
  loginStudent: async (data) => {
    const res = await fetch(`${API_URL}/auth/student/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error((await res.json()).message);
    return res.json();
  },

  // Classes
  getClasses: async () => {
    const res = await fetch(`${API_URL}/class`, {
        // Add auth header if needed later
    });
    if (!res.ok) throw new Error((await res.json()).message || 'Failed to fetch classes');
    const data = await res.json();
    return data.classes;
  },
  createClass: async (data) => {
    const res = await fetch(`${API_URL}/class`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error((await res.json()).message);
    return res.json();
  },
  deleteClass: async (id) => {
    const res = await fetch(`${API_URL}/class/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error((await res.json()).message);
    return res.json();
  },
  updateClassName: async (id, name) => {
    const res = await fetch(`${API_URL}/class/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) throw new Error((await res.json()).message);
    return res.json();
  },
  addStudent: async (classId, data) => {
    const res = await fetch(`${API_URL}/class/${classId}/student`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error((await res.json()).message);
    return res.json();
  },
  addSubject: async (classId, subject) => {
    const res = await fetch(`${API_URL}/class/${classId}/subject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject }),
    });
    if (!res.ok) throw new Error((await res.json()).message);
    return res.json();
  },

  // Student
  getStudent: async (id) => {
    const res = await fetch(`${API_URL}/student/${id}`);
    if (!res.ok) throw new Error((await res.json()).message);
    return res.json();
  },
  updateMarks: async (id, data) => {
    const res = await fetch(`${API_URL}/student/${id}/marks`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error((await res.json()).message);
    return res.json();
  },
  changePassword: async (id, data) => {
    const res = await fetch(`${API_URL}/student/${id}/password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error((await res.json()).message);
    return res.json();
  },
};
