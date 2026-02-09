import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function TeacherRegister() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name || !username || !phone || !email || !password) {
      setMessage('Please fill in all fields.')
      return
    }
    try {
      await api.registerTeacher({ name, username, password, email, phone })
      alert('Registration successful! Please login.')
      navigate('/teacher')
    } catch (err) {
      console.error(err)
      setMessage(err.message || 'Registration failed.')
    }
  }

  return (
    <>
      <Link to="/teacher" style={{ position: 'fixed', top: 12, left: 12, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 9999, color: '#374151', textDecoration: 'none', background: '#f9fafb', zIndex: 50 }}>
        <span style={{ fontSize: 16 }}>←</span>
        <span>Back</span>
      </Link>
      <div style={{ maxWidth: 420, margin: '80px auto', padding: 24, border: '1px solid #e5e7eb', borderRadius: 8 }}>
        <h1 style={{ marginBottom: 16, fontSize: 24 }}>Register as Teacher</h1>
      <form onSubmit={handleSubmit}>
        <label style={{ display: 'block', marginBottom: 8 }}>
          Full Name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            style={{ width: '100%', marginTop: 6, padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 6 }}
          />
        </label>

        <label style={{ display: 'block', margin: '12px 0 8px' }}>
          Username
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Choose a username"
            style={{ width: '100%', marginTop: 6, padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 6 }}
          />
        </label>

        <label style={{ display: 'block', margin: '12px 0 8px' }}>
          Phone Number
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter phone number"
            style={{ width: '100%', marginTop: 6, padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 6 }}
          />
        </label>

        <label style={{ display: 'block', margin: '12px 0 8px' }}>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email"
            style={{ width: '100%', marginTop: 6, padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 6 }}
          />
        </label>

        <label style={{ display: 'block', margin: '12px 0 8px' }}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            style={{ width: '100%', marginTop: 6, padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 6 }}
          />
        </label>

        <button type="submit" style={{ width: '100%', marginTop: 16, padding: '10px 12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
          Register
        </button>
      </form>

      {message && (
        <div style={{ marginTop: 12, color: '#374151' }}>{message}</div>
      )}
    </div>
    </>
  )
}