const apiBase = 'http://localhost:5000/api';

async function testBackend() {
  console.log('Starting backend verification...');

  // 1. Register Teacher
  const teacherUser = 'verify_teacher_' + Date.now();
  console.log(`\n1. Registering teacher: ${teacherUser}`);
  try {
    const regRes = await fetch(`${apiBase}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Verify Teacher',
        username: teacherUser,
        password: 'password123',
        email: 'test@example.com',
        phone: '1234567890'
      })
    });
    if (!regRes.ok) throw new Error(await regRes.text());
    console.log('   Success: Teacher registered.');
  } catch (err) {
    console.error('   Failed:', err.message);
    return;
  }

  // 2. Login Teacher
  console.log('\n2. Logging in teacher...');
  let token = '';
  let teacherId = '';
  try {
    const loginRes = await fetch(`${apiBase}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: teacherUser,
        password: 'password123'
      })
    });
    if (!loginRes.ok) throw new Error(await loginRes.text());
    const loginData = await loginRes.json();
    token = loginData.token;
    teacherId = loginData.user.id;
    console.log('   Success: Logged in. Token received.');
  } catch (err) {
    console.error('   Failed:', err.message);
    return;
  }

  // 3. Create Class
  console.log('\n3. Creating class...');
  let classId = '';
  try {
    const classRes = await fetch(`${apiBase}/class`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        name: 'Verification Class',
        teacherId: teacherId
      })
    });
    if (!classRes.ok) throw new Error(await classRes.text());
    const classData = await classRes.json();
    classId = classData._id || classData.id;
    console.log(`   Success: Class created. ID: ${classId}`);
  } catch (err) {
    console.error('   Failed:', err.message);
    return;
  }

  // 4. Add Student
  console.log('\n4. Adding student...');
  let studentId = '';
  const studentUser = 'verify_student_' + Date.now();
  try {
    const stuRes = await fetch(`${apiBase}/class/${classId}/student`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        name: 'Verify Student',
        username: studentUser,
        password: 'password123'
      })
    });
    if (!stuRes.ok) throw new Error(await stuRes.text());
    const stuData = await stuRes.json();
    studentId = stuData._id || stuData.id;
    console.log(`   Success: Student added. ID: ${studentId}`);
  } catch (err) {
    console.error('   Failed:', err.message);
    return;
  }

  // 5. Add Subject
  console.log('\n5. Adding subject...');
  try {
    const subRes = await fetch(`${apiBase}/class/${classId}/subject`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        subject: 'Math'
      })
    });
    if (!subRes.ok) throw new Error(await subRes.text());
    console.log('   Success: Subject added.');
  } catch (err) {
    console.error('   Failed:', err.message);
    return;
  }

  // 6. Student Login
  console.log('\n6. Student Login...');
  let studentToken = '';
  try {
    const sLoginRes = await fetch(`${apiBase}/auth/student/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: studentUser,
        password: 'password123'
      })
    });
    if (!sLoginRes.ok) throw new Error(await sLoginRes.text());
    const sLoginData = await sLoginRes.json();
    studentToken = sLoginData.token;
    console.log('   Success: Student logged in.');
  } catch (err) {
    console.error('   Failed:', err.message);
    return;
  }

  console.log('\nBackend Verification Completed Successfully!');
}

testBackend();
