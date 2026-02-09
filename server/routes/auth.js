import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Student from '../models/Student.js';

const router = express.Router();

// Teacher Register
router.post('/register', async (req, res) => {
  try {
    const { username, password, name } = req.body;
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ message: 'Username already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, password: hashedPassword, name });
    await user.save();
    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Teacher Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: 'teacher' }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, username: user.username, name: user.name } });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Student Login
router.post('/student/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const student = await Student.findOne({ username });
    if (!student) return res.status(400).json({ message: 'Invalid credentials' });

    // Assuming simple password check for students or hashed if you decide later.
    // Given the initial requirement wasn't clear about student pw hashing, let's treat it as plain text to match frontend logic or hash it if possible.
    // The previous frontend just compared raw strings. Let's stick to raw string comparison for student password as per previous logic, 
    // OR upgrade to hashing. Plan said secure so let's use hashing. But initial students created by teacher might have simple passwords.
    // Wait, teacher creates student. So teacher sets password. 
    // Let's assume teacher sets a password and we hash it.
    
    // WARNING: If manual migration of data happens, passwords need care. 
    // For new system, let's hash student passwords too.
    
    // Check if password matches (assuming hashed)
    // If we want to support legacy logic where teacher sets "123", we should hash "123" on creation.
    
    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: student._id, role: 'student', classId: student.classId }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, student: { id: student._id, username: student.username, name: student.name, classId: student.classId } });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
