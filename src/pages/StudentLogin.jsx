import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function StudentLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!username || !password) {
      setMessage('Please enter both username and password.')
      return
    }

    // Authenticate using teacher-provided credentials stored in localStorage (lmsData)
    try {
      const raw = localStorage.getItem('lmsData')
      if (!raw) {
        setMessage('No data found. Please contact your teacher.')
        return
      }
      const data = JSON.parse(raw)
      const classes = Array.isArray(data.classes) ? data.classes : []
      let found = null
      let foundClass = null
      for (const cls of classes) {
        const students = Array.isArray(cls.students) ? cls.students : []
        const match = students.find((s) => (s.username || '').trim() === username.trim() && (s.password || '').trim() === password.trim())
        if (match) {
          found = match
          foundClass = cls
          break
        }
      }

      if (!found || !foundClass) {
        setMessage('Invalid credentials. Please try again or contact your teacher.')
        return
      }

      // Persist session and redirect to dashboard
      localStorage.setItem('studentSession', JSON.stringify({ classId: foundClass.id, studentId: found.id }))
      navigate('/student/dashboard')
    } catch (err) {
      console.error(err)
      setMessage('Login failed due to an unexpected error.')
    }
  }

  return (
    <>

      <div style={{ textAlign: 'center', marginTop: 32, marginBottom: 12 }}>
        <h2 style={{ fontSize: 24, fontWeight: 600 }}>Student Learning Analyser</h2>
      </div>

      <div style={{ maxWidth: 360, margin: '0 auto', padding: 24, border: '1px solid #e5e7eb', borderRadius: 8 }}>
        <h1 style={{ marginBottom: 16, fontSize: 24 }}>Student Login</h1>
        <p style={{ color: '#6b7280', marginBottom: 16 }}>Use the credentials provided by your teacher.</p>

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

        {message && (
          <div style={{ marginTop: 12, color: '#374151' }}>{message}</div>
        )}

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <Link to="/teacher" style={{ color: '#2563eb', textDecoration: 'none' }}>
            Login as teacher
          </Link>
        </div>
      </div>
    </>
  )
}