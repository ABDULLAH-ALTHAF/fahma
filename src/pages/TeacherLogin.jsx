import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function TeacherLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username || !password) return
    try {
      const data = await api.loginTeacher({ username, password })
      localStorage.setItem('teacherSession', JSON.stringify({ username: data.user.username, token: data.token, name: data.user.name, id: data.user.id }))
      navigate('/teacher/dashboard')
    } catch (err) {
      console.error(err)
      alert(err.message || 'Login failed')
    }
  }

  return (
    <>
      <div style={{ textAlign: 'center', marginTop: 32, marginBottom: 12 }}>
        <h2 style={{ fontSize: 24, fontWeight: 600 }}>Student Learning Analyser</h2>
      </div>

      <div style={{ maxWidth: 360, margin: '0 auto', padding: '36px 24px 24px', border: '1px solid #e5e7eb', borderRadius: 8, position: 'relative' }}>
        <Link
          to="/"
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 10px',
            border: '1px solid #d1d5db',
            borderRadius: 9999,
            color: '#374151',
            textDecoration: 'none',
            background: '#f9fafb',
          }}
        >
          <span style={{ fontSize: 16 }}>←</span>
          <span>Student</span>
        </Link>

        <h1 style={{ marginBottom: 16, fontSize: 24 }}>Teacher Login</h1>
        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginBottom: 8 }}>
            Username
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              style={{ width: '100%', marginTop: 6, padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 6 }}
            />
          </label>

          <label style={{ display: 'block', margin: '12px 0 8px' }}>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              style={{ width: '100%', marginTop: 6, padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 6 }}
            />
          </label>

          <button type="submit" style={{ width: '100%', marginTop: 16, padding: '10px 12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
            Log In
          </button>
        </form>

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <Link to="/teacher/register" style={{ color: '#2563eb', textDecoration: 'none' }}>
            Register as a teacher
          </Link>
        </div>
      </div>
    </>
  )
}