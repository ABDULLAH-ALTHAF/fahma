import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function TeacherDashboard() {
  const [data, setData] = useState({ classes: [] })
  const [className, setClassName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadClasses()
  }, [])

  const loadClasses = async () => {
    try {
      setLoading(true)
      const classes = await api.getClasses()
      setData({ classes })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const addClass = async (e) => {
    e.preventDefault()
    const name = className.trim()
    if (!name) return
    try {
      const userData = localStorage.getItem('teacherSession')
      if (!userData) return
      const user = JSON.parse(userData)
      const newClass = await api.createClass({ name, teacherId: user.id })
      setData((prev) => ({ ...prev, classes: [...prev.classes, newClass] }))
      setClassName('')
    } catch (err) {
      console.error(err)
      alert('Failed to create class')
    }
  }

  const deleteClass = async (id) => {
    if (!confirm('Delete this class?')) return
    try {
      await api.deleteClass(id)
      setData((prev) => ({ ...prev, classes: prev.classes.filter((c) => c._id !== id && c.id !== id) }))
    } catch (err) {
      console.error(err)
      alert('Failed to delete class')
    }
  }

  const editClassName = async (id) => {
    const cls = data.classes.find((c) => (c._id === id || c.id === id))
    if (!cls) return
    const next = prompt('Edit class name:', cls.name)
    if (next === null) return
    const name = next.trim()
    if (!name) return
    try {
      const updated = await api.updateClassName(id, name)
      setData((prev) => ({
        ...prev,
        classes: prev.classes.map((c) => ((c._id === id || c.id === id) ? updated : c)),
      }))
    } catch (err) {
      console.error(err)
      alert('Failed to update class name')
    }
  }

  const [activeTab, setActiveTab] = useState('Classes')
  const [selectedClassId, setSelectedClassId] = useState('')
  const [qaClassId, setQaClassId] = useState('')
  const [qaStudentId, setQaStudentId] = useState('')
  /* Use _id generally from mongo but fallback to id just in case during transition */
  const getId = (obj) => obj._id || obj.id
  const classes = useMemo(() => data.classes || [], [data])
  const selectedClass = useMemo(() => classes.find((c) => getId(c) === selectedClassId) || null, [classes, selectedClassId])
  const allStudents = useMemo(() => {
    const list = []
    classes.forEach((cls) => {
      (cls.students || []).forEach((s) => list.push({ ...s, classId: getId(cls), className: cls.name }))
    })
    return list
  }, [classes])
  const teacherName = (() => { try { const raw = localStorage.getItem('teacherSession'); return raw ? (JSON.parse(raw)?.username || 'Teacher') : 'Teacher' } catch { return 'Teacher' } })()
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('teacherSession')
    navigate('/teacher')
  }

  return (
    <div style={{ padding: '16px 16px 24px' }}>
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, background: '#ffffff', borderBottom: '1px solid #e5e7eb', padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 50 }}>
        <div style={{ fontWeight: 700, color: '#111827' }}>Teacher's Dashboard</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#e5e7eb' }}></div>
          <div style={{ color: '#374151', marginRight: 10 }}>Welcome, {teacherName}</div>
          <button onClick={handleLogout} style={{ padding: '6px 12px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '14px' }}>Logout</button>
        </div>
      </div>

      <div style={{ marginTop: 60 }}>
        <div style={{ padding: '0 16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20, alignItems: 'start' }}>
        <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 12 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Quick Actions</div>
          <form onSubmit={addClass} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input type="text" value={className} onChange={(e) => setClassName(e.target.value)} placeholder="New class name" style={{ flex: 1, padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }} />
            <button type="submit" style={{ padding: '8px 10px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6 }}>+ Add Class</button>
          </form>

          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 6 }}>Add student to class</div>
            <select value={qaClassId} onChange={(e) => setQaClassId(e.target.value)} style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}>
              <option value="">Select class</option>
              {classes.map((c) => (<option key={getId(c)} value={getId(c)}>{c.name}</option>))}
            </select>
            <button onClick={() => { if (qaClassId) navigate(`/teacher/class/${qaClassId}?mode=student`) }} style={{ width: '100%', marginTop: 8, padding: '8px 10px', border: '1px solid #2563eb', color: '#2563eb', borderRadius: 6 }}>+ Add Student</button>
          </div>

          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 6 }}>Add subject to class</div>
            <select value={qaClassId} onChange={(e) => setQaClassId(e.target.value)} style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}>
              <option value="">Select class</option>
              {classes.map((c) => (<option key={getId(c)} value={getId(c)}>{c.name}</option>))}
            </select>
            <button onClick={() => { if (qaClassId) navigate(`/teacher/class/${qaClassId}?mode=subject`) }} style={{ width: '100%', marginTop: 8, padding: '8px 10px', border: '1px solid #10b981', color: '#10b981', borderRadius: 6 }}>+ Add Subject</button>
          </div>

          <div>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 6 }}>Enter marks</div>
            <select value={qaClassId} onChange={(e) => { setQaClassId(e.target.value); setQaStudentId('') }} style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}>
              <option value="">Select class</option>
              {classes.map((c) => (<option key={getId(c)} value={getId(c)}>{c.name}</option>))}
            </select>
            <select value={qaStudentId} onChange={(e) => setQaStudentId(e.target.value)} style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6, marginTop: 8 }}>
              <option value="">Select student</option>
              {(classes.find((c) => getId(c) === qaClassId)?.students || []).map((s) => (<option key={getId(s)} value={getId(s)}>{s.name}</option>))}
            </select>
            <button onClick={() => { if (qaClassId && qaStudentId) navigate(`/teacher/class/${qaClassId}/student/${qaStudentId}`) }} style={{ width: '100%', marginTop: 8, padding: '8px 10px', background: '#f59e0b', color: '#111827', border: 'none', borderRadius: 6 }}>+ Enter Mark</button>
          </div>
        </div>

        <div>
          <div style={{ borderBottom: '1px solid #e5e7eb', padding: '8px 0', display: 'flex', gap: 12, alignItems: 'center' }}>
            {['Classes', 'Students', 'Subjects', 'Grades', 'Reports'].map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '6px 10px', border: 'none', background: activeTab === tab ? '#2563eb' : 'transparent', color: activeTab === tab ? '#fff' : '#374151', borderRadius: 6, cursor: 'pointer' }}>{tab}</button>
            ))}
          </div>
          {activeTab === 'Classes' && (
              <div style={{ marginTop: 12 }}>
                <div style={{ border: '1px solid #e5e7eb', borderRadius: 8 }}>
                <div style={{ padding: 12, borderBottom: '1px solid #e5e7eb', fontWeight: 600 }}>My Classes</div>
                {classes.length === 0 ? (
                  <div style={{ padding: 12, color: '#6b7280' }}>No classes yet. Use Quick Actions to add.</div>
                ) : (
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {classes.map((cls) => (
                      <li key={getId(cls)} style={{ padding: 12, borderTop: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <button onClick={() => setSelectedClassId(getId(cls))} style={{ background: 'transparent', border: 'none', color: '#2563eb', fontWeight: 600, cursor: 'pointer' }}>{cls.name}</button>
                          <span style={{ color: '#6b7280' }}>(Students: {cls.students.length})</span>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button onClick={() => editClassName(getId(cls))} style={{ padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}>Edit</button>
                          <button onClick={() => deleteClass(getId(cls))} style={{ padding: '6px 10px', border: '1px solid #ef4444', color: '#ef4444', borderRadius: 6 }}>Delete</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {selectedClass && (
                <div style={{ marginTop: 16, border: '1px solid #e5e7eb', borderRadius: 8 }}>
                  <div style={{ padding: 12, borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 600 }}>Students in {selectedClass.name}</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => navigate(`/teacher/class/${selectedClass.id}?mode=subject`)} style={{ padding: '6px 10px', border: '1px solid #10b981', color: '#10b981', borderRadius: 6 }}>Add Subject</button>
                      <button onClick={() => navigate(`/teacher/class/${selectedClass.id}?mode=student`)} style={{ padding: '6px 10px', border: '1px solid #2563eb', color: '#2563eb', borderRadius: 6 }}>Add Student</button>
                    </div>
                  </div>
                  {selectedClass.students.length === 0 ? (
                    <div style={{ padding: 12, color: '#6b7280' }}>No students yet.</div>
                  ) : (
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                      {selectedClass.students.map((s) => (
                        <li key={getId(s)} style={{ padding: 12, borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <button onClick={() => navigate(`/teacher/class/${getId(selectedClass)}/student/${getId(s)}`)} style={{ background: 'transparent', border: 'none', color: '#2563eb', fontWeight: 600, cursor: 'pointer' }}>{s.name}</button>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <span style={{ color: '#6b7280' }}>({s.username})</span>
                            <button onClick={() => navigate(`/teacher/class/${getId(selectedClass)}/student/${getId(s)}`)} style={{ padding: '6px 10px', border: '1px solid #f59e0b', color: '#f59e0b', borderRadius: 6 }}>Add Marks</button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'Students' && (
            <div style={{ marginTop: 12, border: '1px solid #e5e7eb', borderRadius: 8 }}>
              <div style={{ padding: 12, borderBottom: '1px solid #e5e7eb', fontWeight: 600 }}>All Students</div>
              {allStudents.length === 0 ? (
                <div style={{ padding: 12, color: '#6b7280' }}>No students yet.</div>
              ) : (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {allStudents.map((s) => (
                    <li key={s.id} style={{ padding: 12, borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <button onClick={() => navigate(`/teacher/class/${s.classId}/student/${s.id}`)} style={{ background: 'transparent', border: 'none', color: '#2563eb', fontWeight: 600, cursor: 'pointer' }}>{s.name}</button>
                      <span style={{ color: '#6b7280' }}>{s.className}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {activeTab === 'Subjects' && (
            <div style={{ marginTop: 12, border: '1px solid #e5e7eb', borderRadius: 8 }}>
              <div style={{ padding: 12, borderBottom: '1px solid #e5e7eb', fontWeight: 600 }}>Subjects</div>
              {classes.length === 0 ? (
                <div style={{ padding: 12, color: '#6b7280' }}>No subjects yet.</div>
              ) : (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {classes.flatMap((cls) => (cls.subjects || []).map((subject) => ({ subject, classId: getId(cls), className: cls.name, studentCount: (cls.students || []).length }))).map((s, idx) => (
                    <li key={`${s.classId}-${s.subject}-${idx}`} style={{ padding: 12, borderTop: '1px solid #e5e7eb', display: 'grid', gridTemplateColumns: '2fr 1fr', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.subject}</div>
                        <div style={{ color: '#6b7280' }}>{s.className}</div>
                      </div>
                      <div style={{ color: '#374151' }}>Students: {s.studentCount}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {activeTab === 'Grades' && (
            <div style={{ marginTop: 12, border: '1px solid #e5e7eb', borderRadius: 8 }}>
              <div style={{ padding: 12, borderBottom: '1px solid #e5e7eb', fontWeight: 600 }}>Latest Exam Grades</div>
              {allStudents.length === 0 ? (
                <div style={{ padding: 12, color: '#6b7280' }}>No students yet.</div>
              ) : (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {allStudents.map((s) => (
                    <li key={getId(s)} style={{ padding: 12, borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button onClick={() => navigate(`/teacher/class/${s.classId}/student/${getId(s)}`)} style={{ background: 'transparent', border: 'none', color: '#2563eb', fontWeight: 600, cursor: 'pointer' }}>{s.name}</button>
                        <span style={{ color: '#6b7280' }}>{s.className}</span>
                      </div>
                      <div style={{ color: '#374151' }}>{(() => { const exams = Array.isArray(s.exams) ? s.exams : []; if (!exams.length) return 'N/A'; const latest = exams[exams.length - 1]; const marks = Array.isArray(latest.marks) ? latest.marks : []; if (!marks.length) return 'N/A'; let obt = 0, out = 0; marks.forEach((m) => { const mark = typeof m.mark === 'number' ? m.mark : 0; const max = typeof m.outOf === 'number' && m.outOf > 0 ? m.outOf : 100; obt += mark; out += max; }); return out > 0 ? `${Math.round((obt / out) * 100)}%` : 'N/A' })()}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {activeTab === 'Reports' && (
            <div style={{ marginTop: 12, border: '1px solid #e5e7eb', borderRadius: 8 }}>
              <div style={{ padding: 12, borderBottom: '1px solid #e5e7eb', fontWeight: 600 }}>Reports</div>
              {allStudents.length === 0 ? (
                <div style={{ padding: 12, color: '#6b7280' }}>No students yet.</div>
              ) : (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {allStudents.map((s) => (
                    <li key={getId(s)} style={{ padding: 12, borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <button onClick={() => navigate(`/teacher/class/${s.classId}/student/${getId(s)}`)} style={{ background: 'transparent', border: 'none', color: '#2563eb', fontWeight: 600, cursor: 'pointer' }}>{s.name}</button>
                      <span style={{ color: '#6b7280' }}>View Learning Graph</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
          </div>
        </div>
      </div>
    </div>
  )
}