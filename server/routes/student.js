import express from 'express';
import Student from '../models/Student.js';
import bcrypt from 'bcryptjs';

const router = express.Router();

// Get student details
router.get('/:id', async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) return res.status(404).json({ message: 'Student not found' });
        res.json(student);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update marks (Teacher)
router.put('/:id/marks', async (req, res) => {
    try {
        const { examName, marks, outOf } = req.body; // marks: {subject: val}, outOf: {subject: val}
        const student = await Student.findById(req.params.id);
        
        // Check if exam exists, if so update, else push
        // Simple logic: just push new exam entry for now as per previous logic which seemed to be "add mark"
        // But duplicates? The previous logic was array of exams.
        
        student.exams.push({ name: examName, marks, outOf });
        await student.save();
        res.json(student);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Change password (Student)
router.put('/:id/password', async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const student = await Student.findById(req.params.id);
        
        const isMatch = await bcrypt.compare(oldPassword, student.password);
        if (!isMatch) return res.status(400).json({ message: 'Incorrect old password' });
        
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        student.password = hashedPassword;
        await student.save();
        
        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
