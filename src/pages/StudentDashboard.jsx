import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function StudentDashboard() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [student, setStudent] = useState(null)
  const [className, setClassName] = useState('')
  const [classObj, setClassObj] = useState(null)
  const [changePwOpen, setChangePwOpen] = useState(false)
  const [oldPw, setOldPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')

  useEffect(() => {
    try {
      const sessionRaw = localStorage.getItem('studentSession')
      const dataRaw = localStorage.getItem('lmsData')
      if (!sessionRaw || !dataRaw) {
        setError('No student session found. Please log in again.')
        setLoading(false)
        return
      }
      const session = JSON.parse(sessionRaw)
      const data = JSON.parse(dataRaw)
      const cls = data.classes?.find((c) => c.id === session.classId)
      if (!cls) {
        setError('Class not found. Please contact your teacher.')
        setLoading(false)
        return
      }
      const stu = cls.students?.find((s) => s.id === session.studentId)
      if (!stu) {
        setError('Student not found. Please contact your teacher.')
        setLoading(false)
        return
      }
      setStudent(stu)
      setClassName(cls.name || 'Class')
      setClassObj(cls)
      setLoading(false)
    } catch (e) {
      console.error(e)
      setError('Failed to load student data.')
      setLoading(false)
    }
  }, [])

  const subjects = useMemo(() => classObj?.subjects || [], [classObj])
  const exams = useMemo(() => student?.exams || [], [student])

  const totalsAcrossExams = useMemo(() => {
    return exams.map((ex) => {
      const marksObj = ex.marks || {}
      const outOfObj = ex.outOf || {}
      let obtained = 0
      let outOf = 0
      subjects.forEach((sub) => {
        const markVal = Number(marksObj[sub] ?? 0)
        const outOfVal = Number(outOfObj[sub] ?? 100)
        obtained += isNaN(markVal) ? 0 : markVal
        outOf += isNaN(outOfVal) ? 0 : outOfVal
      })
      return { examName: ex.name || 'Exam', obtained, outOf }
    })
  }, [exams, subjects])

  const latestSummary = useMemo(() => {
    if (!exams.length) return null
    const latest = exams[exams.length - 1]
    const marksObj = latest.marks || {}
    const outOfObj = latest.outOf || {}
    if (!subjects.length) return null
    let top = null
    let low = null
    let totalObtained = 0
    let totalOutOf = 0
    subjects.forEach((sub) => {
      const mark = Number(marksObj[sub] ?? 0)
      const max = Number(outOfObj[sub] ?? 100)
      const safeMark = isNaN(mark) ? 0 : mark
      const safeMax = isNaN(max) || max <= 0 ? 100 : max
      totalObtained += safeMark
      totalOutOf += safeMax
      if (!top || safeMark / safeMax > (top.mark / top.outOf)) top = { subject: sub, mark: safeMark, outOf: safeMax }
      if (!low || safeMark / safeMax < (low.mark / low.outOf)) low = { subject: sub, mark: safeMark, outOf: safeMax }
    })
    const percent = totalOutOf > 0 ? Math.round((totalObtained / totalOutOf) * 100) : 0
    return { examName: latest.name || 'Exam', top, low, totalObtained, totalOutOf, percent }
  }, [exams, subjects])

  function handleChangePassword(e) {
    e.preventDefault()
    setError('')
    if (!oldPw || !newPw || !confirmPw) {
      setError('Please fill in all password fields.')
      return
    }
    if (newPw.length < 4) {
      setError('New password must be at least 4 characters.')
      return
    }
    if (newPw !== confirmPw) {
      setError('New password and confirm password do not match.')
      return
    }
    try {
      const sessionRaw = localStorage.getItem('studentSession')
      const dataRaw = localStorage.getItem('lmsData')
      if (!sessionRaw || !dataRaw) {
        setError('Session expired. Please log in again.')
        return
      }
      const session = JSON.parse(sessionRaw)
      const data = JSON.parse(dataRaw)
      const clsIndex = (data.classes || []).findIndex((c) => c.id === session.classId)
      if (clsIndex === -1) {
        setError('Class not found.')
        return
      }
      const stuIndex = (data.classes[clsIndex].students || []).findIndex((s) => s.id === session.studentId)
      if (stuIndex === -1) {
        setError('Student not found.')
        return
      }
      const currentPw = data.classes[clsIndex].students[stuIndex].password || ''
      if (String(oldPw) !== String(currentPw)) {
        setError('Current password is incorrect.')
        return
      }
      data.classes[clsIndex].students[stuIndex].password = newPw
      localStorage.setItem('lmsData', JSON.stringify(data))
      setStudent({ ...data.classes[clsIndex].students[stuIndex] })
      setOldPw('')
      setNewPw('')
      setConfirmPw('')
      setChangePwOpen(false)
      alert('Password changed successfully.')
    } catch (err) {
      console.error(err)
      setError('Failed to change password.')
    }
  }

  if (loading) {
    return <div style={{ padding: 24 }}>Loading dashboard...</div>
  }

  if (error) {
    return (
      <div style={{ padding: 24 }}>
        <div style={{ position: 'fixed', top: 16, left: 16 }}>
          <Link to="/" style={{ textDecoration: 'none', color: '#2563eb' }}>Back</Link>
        </div>
        <h2 style={{ marginTop: 32 }}>Student Dashboard</h2>
        <p style={{ color: '#b91c1c' }}>{error}</p>
      </div>
    )
  }

  const barMaxHeight = 140
  const palette = ['#2563eb', '#059669', '#d97706', '#ef4444', '#7c3aed']

  return (
    <div style={{ padding: 24 }}>
      <div style={{ position: 'fixed', top: 16, left: 16, display: 'flex', gap: 12 }}>
        <button
          onClick={() => {
            localStorage.removeItem('studentSession')
            navigate('/')
          }}
          style={{ background: 'transparent', border: '1px solid #2563eb', color: '#2563eb', cursor: 'pointer', borderRadius: 6, padding: '6px 10px' }}
        >Logout</button>
        <button
          onClick={() => setChangePwOpen((v) => !v)}
          style={{ background: 'transparent', border: '1px solid #374151', color: '#374151', cursor: 'pointer', borderRadius: 6, padding: '6px 10px' }}
        >Change Password</button>
      </div>

      <h2 style={{ marginTop: 32, fontSize: 24, fontWeight: 600 }}>Welcome, {student?.name || 'Student'}</h2>
      <p style={{ color: '#6b7280' }}>{className}</p>

      {changePwOpen ? (
        <div style={{ marginTop: 16, border: '1px solid #e5e7eb', borderRadius: 8, padding: 16, maxWidth: 420 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>Change Password</h3>
          <form onSubmit={handleChangePassword}>
            <div style={{ display: 'grid', gap: 10 }}>
              <label>
                <div style={{ fontSize: 12, color: '#6b7280' }}>Current Password</div>
                <input type="password" value={oldPw} onChange={(e) => setOldPw(e.target.value)} style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: 6, padding: '8px 10px' }} />
              </label>
              <label>
                <div style={{ fontSize: 12, color: '#6b7280' }}>New Password</div>
                <input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: 6, padding: '8px 10px' }} />
              </label>
              <label>
                <div style={{ fontSize: 12, color: '#6b7280' }}>Confirm New Password</div>
                <input type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: 6, padding: '8px 10px' }} />
              </label>
              <button type="submit" style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 10px', cursor: 'pointer' }}>Update Password</button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Exams overview list (read-only) */}
      <div style={{ marginTop: 24, border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>Your Exams</h3>
        {exams.length === 0 ? (
          <p style={{ color: '#6b7280' }}>No exams found. Your teacher will upload marks here.</p>
        ) : (
          <div>
            {exams.map((ex, idx) => (
              <div key={idx} style={{ padding: '8px 0', borderBottom: idx < exams.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ fontWeight: 500 }}>{ex.name || `Exam ${idx + 1}`}</div>
                  <div style={{ color: '#374151' }}>
                    {(() => {
                      const marksObj = ex.marks || {}
                      const outOfObj = ex.outOf || {}
                      let obtained = 0
                      let outOf = 0
                      subjects.forEach((sub) => {
                        const markVal = Number(marksObj[sub] ?? 0)
                        const outOfVal = Number(outOfObj[sub] ?? 100)
                        obtained += isNaN(markVal) ? 0 : markVal
                        outOf += isNaN(outOfVal) ? 0 : outOfVal
                      })
                      const percent = outOf > 0 ? Math.round((obtained / outOf) * 100) : 0
                      return `${obtained}/${outOf} (${percent}%)`
                    })()}
                  </div>
                </div>
                {/* per-subject marks */}
                {subjects.length ? (
                  <div style={{ marginTop: 8 }}>
                    {subjects.map((sub, i) => (
                      <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 120px', padding: '4px 0' }}>
                        <div style={{ color: '#374151' }}>{sub}</div>
                        <div style={{ textAlign: 'right', color: '#374151' }}>
                          {`${Number(ex.marks?.[sub] ?? 0)}/${Number(ex.outOf?.[sub] ?? 100)}`}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Performance summary */}
      <div style={{ marginTop: 24, border: '1px solid #e5e7eb', borderRadius: 8, padding: 16 }}>
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>Performance Summary</h3>
        {totalsAcrossExams.length === 0 ? (
          <p style={{ color: '#6b7280' }}>No performance data yet.</p>
        ) : (
          <div>
            {/* Comparison chart */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, padding: '12px 8px', border: '1px dashed #e5e7eb', borderRadius: 6 }}>
              {totalsAcrossExams.map((t, i) => {
                const pct = t.outOf > 0 ? Math.round((t.obtained / t.outOf) * 100) : 0
                const height = Math.round((pct / 100) * barMaxHeight)
                return (
                  <div key={i} style={{ textAlign: 'center' }}>
                    <div style={{ width: 36, height: height, background: palette[i % palette.length], borderRadius: 4 }}></div>
                    <div style={{ marginTop: 6, fontSize: 12, color: '#374151' }}>{t.examName}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>{pct}%</div>
                  </div>
                )
              })}
            </div>

            {/* Latest exam insights */}
            {latestSummary ? (
              <div style={{ marginTop: 16 }}>
                <div style={{ marginBottom: 8, color: '#374151' }}>
                  Latest: <strong>{latestSummary.examName}</strong> — {latestSummary.totalObtained}/{latestSummary.totalOutOf} ({latestSummary.percent}%)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={{ border: '1px solid #f3f4f6', borderRadius: 6, padding: 10 }}>
                    <div style={{ fontWeight: 600 }}>Top Subject</div>
                    {latestSummary.top ? (
                      <div style={{ color: '#374151' }}>{latestSummary.top.subject}: {latestSummary.top.mark}/{latestSummary.top.outOf}</div>
                    ) : (
                      <div style={{ color: '#6b7280' }}>N/A</div>
                    )}
                  </div>
                  <div style={{ border: '1px solid #f3f4f6', borderRadius: 6, padding: 10 }}>
                    <div style={{ fontWeight: 600 }}>Lowest Subject</div>
                    {latestSummary.low ? (
                      <div style={{ color: '#374151' }}>{latestSummary.low.subject}: {latestSummary.low.mark}/{latestSummary.low.outOf}</div>
                    ) : (
                      <div style={{ color: '#6b7280' }}>N/A</div>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}