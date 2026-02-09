import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'



function computeSummary(subjects, exams) {
  if (!exams || exams.length === 0 || subjects.length === 0) return null
  const latest = exams[exams.length - 1]
  const marks = latest.marks || {}
  const outOf = latest.outOf || {}
  let total = 0
  let maxTotal = 0
  let highest = { subject: null, mark: -Infinity }
  let lowest = { subject: null, mark: Infinity }
  subjects.forEach((sub) => {
    const m = Number(marks[sub] ?? 0)
    const o = Number(outOf[sub] ?? 100)
    total += m
    maxTotal += o
    if (m > highest.mark) highest = { subject: sub, mark: m }
    if (m < lowest.mark) lowest = { subject: sub, mark: m }
  })
  const pct = maxTotal ? (total / maxTotal) * 100 : 0
  let grade = 'D'
  if (pct >= 85) grade = 'A'
  else if (pct >= 70) grade = 'B'
  else if (pct >= 50) grade = 'C'
  return { latestExamName: latest.name, total, highest, lowest, grade }
}

function totalsAcrossExams(subjects, exams) {
  return exams.map((ex) => {
    const marks = ex.marks || {}
    const outOf = ex.outOf || {}
    const total = subjects.reduce((sum, s) => sum + Number(marks[s] ?? 0), 0)
    const outOfTotal = subjects.reduce((sum, s) => sum + Number(outOf[s] ?? 100), 0)
    return { name: ex.name, total, outOfTotal }
  })
}

export default function StudentDetail() {
  const { classId, studentId } = useParams()
  const navigate = useNavigate()
  // Data state now just holds student and class context if needed
  const [student, setStudent] = useState(null)
  const [cls, setCls] = useState(null)
  const [loading, setLoading] = useState(true)

  const [examName, setExamName] = useState('')
  const [currentMarks, setCurrentMarks] = useState({})
  const [currentOutOf, setCurrentOutOf] = useState({})

  useEffect(() => {
    loadData()
  }, [studentId, classId])

  const loadData = async () => {
    try {
      setLoading(true)
      // We need student details and class details (for subjects)
      // api.getStudent returns student.
      // api.getClasses returns all classes.
      // We can fetch both.
      
      const [studentData, classesData] = await Promise.all([
        api.getStudent(studentId),
        api.getClasses()
      ])
      
      const foundCls = classesData.find((c) => (c._id === classId || c.id === classId))
      
      if (!studentData || !foundCls) {
        alert('Student or Class not found')
        navigate('/teacher/dashboard')
        return
      }
      
      setStudent(studentData)
      setCls(foundCls)

    } catch (err) {
      console.error(err)
      alert('Failed to load data')
      navigate('/teacher/dashboard')
    } finally {
      setLoading(false)
    }
  }

  /* Use _id generally from mongo but fallback to id just in case during transition */
  const getId = (obj) => obj._id || obj.id

  if (loading) return <div style={{ padding: 20 }}>Loading...</div>
  if (!cls || !student) return null

  // We change the flow slightly: "Add Exam" just toggles UI or sets a name?
  // Previous: addExam added empty object to list.
  // New: "Add Exam" simply enables the form or just "Enter Marks" section requires a name.
  // Let's keep "Add Exam" button to set the name we are working on.
  
  const addExam = (e) => {
    e.preventDefault()
    const name = examName.trim()
    if (!name) return
    // We don't save yet, we just set it as "Latest" context or similar?
    // Actually the previous UI was: Add Exam -> Adds to list -> Then you edit "Latest".
    // My backend `updateMarks` pushes a NEW exam.
    // So "Save Marks" will effectively be "Submit Exam".
    // I will treat `examName` as the name for the new exam to be submitted.
    alert(`Ready to enter marks for "${name}". Fill below and click Save Marks.`)
  }

  const updateCombined = (subject, raw) => {
    const str = String(raw ?? '')
    const parts = str.split('/')
    const obtStr = (parts[0] ?? '').trim()
    const outStr = (parts[1] ?? '').trim()

    let nextOut
    if (parts.length === 1) {
      nextOut = currentOutOf[subject] ?? ''
    } else if (outStr === '') {
      nextOut = ''
    } else {
      const o = Number(outStr)
      nextOut = isNaN(o) ? (currentOutOf[subject] ?? '') : Math.max(1, Math.round(o))
    }

    let maxOut = typeof nextOut === 'number' ? nextOut : (typeof currentOutOf[subject] === 'number' ? currentOutOf[subject] : 100)
    let nextObt
    if (obtStr === '') {
      nextObt = ''
    } else {
      const m = Number(obtStr)
      nextObt = isNaN(m) ? (currentMarks[subject] ?? '') : Math.min(Math.max(0, Math.round(m)), maxOut)
    }

    setCurrentOutOf((prev) => ({ ...prev, [subject]: nextOut }))
    setCurrentMarks((prev) => ({ ...prev, [subject]: nextObt }))
  }

  const saveMarksToLatestExam = async () => {
    if (!examName) {
      alert('Please enter an exam name above and click "Add Exam" (or just type it) first.')
      return
    }
    try {
      // Backend expects: { examName, marks, outOf }
      const updatedStudent = await api.updateMarks(getId(student), {
        examName,
        marks: currentMarks,
        outOf: currentOutOf
      })
      setStudent(updatedStudent)
      setCurrentMarks({})
      setCurrentOutOf({})
      setExamName('')
      alert('Exam saved successfully.')
    } catch (err) {
      console.error(err)
      alert('Failed to save marks')
    }
  }

  const editStudentDetails = () => {
    alert('Editing student details is not implemented in this version.')
  }

  const summary = computeSummary(cls.subjects, student.exams || [])
  const totals = totalsAcrossExams(cls.subjects, student.exams || [])

  return (
    <>
      <Link to={`/teacher/class/${classId}`} style={{ position: 'fixed', top: 12, left: 12, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 9999, color: '#374151', textDecoration: 'none', background: '#f9fafb', zIndex: 50 }}>
        <span style={{ fontSize: 16 }}>←</span>
        <span>Back</span>
      </Link>
      <div style={{ maxWidth: 900, margin: '40px auto', padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2>Student: {student.name}</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={editStudentDetails} style={{ padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}>Edit details</button>
          </div>
        </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={{ border: '1px solid #e5e7eb', borderRadius: 8 }}>
          <div style={{ padding: 12, borderBottom: '1px solid #e5e7eb', fontWeight: 600 }}>Exams & Marks</div>

          <form onSubmit={addExam} style={{ display: 'flex', gap: 8, padding: 12 }}>
            <input type="text" value={examName} onChange={(e) => setExamName(e.target.value)} placeholder="New exam name" style={{ flex: 1, padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 6 }} />
            <button type="submit" style={{ padding: '10px 12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 6 }}>Set Exam Name</button>
          </form>

          <div style={{ padding: 12 }}>
            {cls.subjects.length === 0 ? (
              <div style={{ color: '#6b7280' }}>No subjects in this class. Add subjects first.</div>
            ) : (
              <div>
                <div style={{ marginBottom: 8, color: '#374151' }}>Enter marks for <strong>{examName || '...'}</strong>:</div>
                <div style={{ display: 'grid', gridTemplateColumns: '160px 220px', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ fontWeight: 600, color: '#374151' }}>Subject</div>
                  <div style={{ fontWeight: 600, color: '#374151', textAlign: 'center' }}>Obtained / Out of</div>
                </div>
                {cls.subjects.map((sub) => (
                  <div key={sub} style={{ display: 'grid', gridTemplateColumns: '160px 220px', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <label style={{ width: 160, textAlign: 'left' }}>{sub}</label>
                    <input
                      type="text"
                      value={(currentMarks[sub] === undefined && currentOutOf[sub] === undefined) ? '' : `${currentMarks[sub] ?? ''}/${currentOutOf[sub] ?? ''}`}
                      onChange={(e) => updateCombined(sub, e.target.value)}
                      style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6, textAlign: 'center' }}
                    />
                  </div>
                ))}
                <button onClick={saveMarksToLatestExam} style={{ marginTop: 8, padding: '10px 12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6 }}>Save Marks</button>
              </div>
            )}
          </div>

          <div style={{ padding: 12 }}>
            {(student.exams || []).length === 0 ? (
              <div style={{ color: '#6b7280' }}>No exams yet.</div>
            ) : (
              <div>
                <div style={{ marginBottom: 8, fontWeight: 600 }}>Exams:</div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {student.exams.map((ex, i) => (
                    <li key={i} style={{ padding: 8, borderTop: '1px solid #e5e7eb' }}>{ex.name}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div style={{ border: '1px solid #e5e7eb', borderRadius: 8 }}>
          <div style={{ padding: 12, borderBottom: '1px solid #e5e7eb', fontWeight: 600 }}>Report</div>
          <div style={{ padding: 12 }}>
            {!summary ? (
              <div style={{ color: '#6b7280' }}>No marks yet to compute report.</div>
            ) : (
              <div>
                <div style={{ marginBottom: 6 }}>Latest exam: <strong>{summary.latestExamName}</strong></div>
                <div style={{ marginBottom: 6 }}>Total marks: <strong>{summary.total}</strong></div>
                <div style={{ marginBottom: 6 }}>Highest: <strong>{summary.highest.subject}</strong> ({summary.highest.mark})</div>
                <div style={{ marginBottom: 6 }}>Lowest: <strong>{summary.lowest.subject}</strong> ({summary.lowest.mark})</div>
                <div style={{ marginBottom: 12 }}>Grade: <strong>{summary.grade}</strong></div>
              </div>
            )}

            <div style={{ marginTop: 12 }}>
              <div style={{ marginBottom: 6, fontWeight: 600 }}>Exam totals</div>
              {totals.length === 0 ? (
                <div style={{ color: '#6b7280' }}>No exams to display.</div>
              ) : (
                <svg width="100%" height={160} viewBox={`0 0 ${totals.length * 60} 160`}>
                  {totals.map((t, idx) => {
                    const barHeight = Math.round(((t.outOfTotal ? t.total / t.outOfTotal : 0) * 140))
                    const x = idx * 60 + 20
                    const y = 150 - barHeight
                    return (
                      <g key={t.name}>
                        <rect x={x} y={y} width={24} height={barHeight} fill="#2563eb" />
                        <text x={x + 12} y={155} textAnchor="middle" fontSize="10" fill="#374151">{t.name}</text>
                      </g>
                    )
                  })}
                </svg>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}