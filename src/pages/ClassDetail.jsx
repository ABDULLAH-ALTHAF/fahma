import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom'

function loadData() {
  try {
    const raw = localStorage.getItem('lmsData')
    return raw ? JSON.parse(raw) : { classes: [] }
  } catch {
    return { classes: [] }
  }
}

function saveData(data) {
  localStorage.setItem('lmsData', JSON.stringify(data))
}

export default function ClassDetail() {
  const { classId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const mode = useMemo(() => {
    try { return new URLSearchParams(location.search).get('mode') || null } catch { return null }
  }, [location.search])
  const [data, setData] = useState(loadData())
  const [subjectName, setSubjectName] = useState('')
  const [studentName, setStudentName] = useState('')
  const [studentUsername, setStudentUsername] = useState('')
  const [studentPassword, setStudentPassword] = useState('')

  useEffect(() => {
    saveData(data)
  }, [data])

  const cls = useMemo(() => data.classes.find((c) => c.id === classId) || null, [data, classId])

  useEffect(() => {
    if (!cls) {
      alert('Class not found')
      navigate('/teacher/dashboard')
    }
  }, [cls, navigate])

  if (!cls) return null

  const addSubject = (e) => {
    e.preventDefault()
    const name = subjectName.trim()
    if (!name) return
    setData((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === classId ? { ...c, subjects: [...c.subjects, name] } : c)),
    }))
    setSubjectName('')
  }

  const deleteSubject = (name) => {
    if (!confirm(`Delete subject "${name}"?`)) return
    setData((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === classId ? { ...c, subjects: c.subjects.filter((s) => s !== name) } : c)),
    }))
  }

  const addStudent = (e) => {
    e.preventDefault()
    const name = studentName.trim()
    const username = studentUsername.trim()
    const password = studentPassword.trim()
    if (!name || !username || !password) return
    const newStudent = { id: Date.now().toString(), name, username, password, exams: [] }
    setData((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === classId ? { ...c, students: [...c.students, newStudent] } : c)),
    }))
    setStudentName('')
    setStudentUsername('')
    setStudentPassword('')
  }

  const deleteStudent = (id) => {
    if (!confirm('Delete this student?')) return
    setData((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === classId ? { ...c, students: c.students.filter((s) => s.id !== id) } : c)),
    }))
  }

  const editClassName = () => {
    const next = prompt('Edit class name:', cls.name)
    if (next === null) return
    const name = next.trim()
    if (!name) return
    setData((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === classId ? { ...c, name } : c)),
    }))
  }

  return (
    <>
      <Link to="/teacher/dashboard" style={{ position: 'fixed', top: 12, left: 12, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 9999, color: '#374151', textDecoration: 'none', background: '#f9fafb', zIndex: 50 }}>
        <span style={{ fontSize: 16 }}>←</span>
        <span>Back</span>
      </Link>
      <div style={{ maxWidth: 900, margin: '40px auto', padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2>Class: {cls.name}</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={editClassName} style={{ padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}>Edit name</button>
          </div>
        </div>

      <div style={{ display: 'grid', gridTemplateColumns: mode ? '1fr' : '1fr 1fr', gap: 16 }}>
        <div style={{ display: mode === 'student' ? 'none' : 'block', border: '1px solid #e5e7eb', borderRadius: 8 }}>
          <div style={{ padding: 12, borderBottom: '1px solid #e5e7eb', fontWeight: 600 }}>Subjects</div>

          <form onSubmit={addSubject} style={{ display: 'flex', gap: 8, padding: 12 }}>
            <input type="text" value={subjectName} onChange={(e) => setSubjectName(e.target.value)} placeholder="New subject name" style={{ flex: 1, padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 6 }} />
            <button type="submit" style={{ padding: '10px 12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 6 }}>Add Subject</button>
          </form>

          {cls.subjects.length === 0 ? (
            <div style={{ padding: 12, color: '#6b7280' }}>No subjects yet.</div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {cls.subjects.map((name) => (
                <li key={name} style={{ padding: 12, borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{name}</span>
                  <button onClick={() => deleteSubject(name)} style={{ padding: '6px 10px', border: '1px solid #ef4444', color: '#ef4444', borderRadius: 6 }}>Delete</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div style={{ display: mode === 'subject' ? 'none' : 'block', border: '1px solid #e5e7eb', borderRadius: 8 }}>
          <div style={{ padding: 12, borderBottom: '1px solid #e5e7eb', fontWeight: 600 }}>Students</div>

          <form onSubmit={addStudent} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 8, padding: 12 }}>
            <input type="text" value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Student name" style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 6 }} />
            <input type="text" value={studentUsername} onChange={(e) => setStudentUsername(e.target.value)} placeholder="Username" style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 6 }} />
            <input type="password" value={studentPassword} onChange={(e) => setStudentPassword(e.target.value)} placeholder="Password" style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 6 }} />
            <button type="submit" style={{ padding: '10px 12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6 }}>Add Student</button>
          </form>

          {cls.students.length === 0 ? (
            <div style={{ padding: 12, color: '#6b7280' }}>No students yet.</div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {cls.students.map((s) => (
                <li key={s.id} style={{ padding: 12, borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Link to={`/teacher/class/${classId}/student/${s.id}`} style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>{s.name}</Link>
                    <span style={{ color: '#6b7280' }}>({s.username})</span>
                  </div>
                  <button onClick={() => deleteStudent(s.id)} style={{ padding: '6px 10px', border: '1px solid #ef4444', color: '#ef4444', borderRadius: 6 }}>Delete</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
    </>
  )
}