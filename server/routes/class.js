import express from 'express';
import Class from '../models/Class.js';
import Student from '../models/Student.js';
import bcrypt from 'bcryptjs';

const router = express.Router();

// Middleware to verify token (simplified for now, you should implement proper middleware)
const verifyToken = (req, res, next) => {
    // For now purely relying on frontend sending token, validation logic to come
    // Ideally use a middleware function.
    next();
};

// Get all classes for a teacher
router.get('/', async (req, res) => {
    try {
        const classes = await Class.find().populate('students');
        res.json({ classes });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create a class
router.post('/', async (req, res) => {
    try {
        const { name, teacherId } = req.body;
        const newClass = new Class({ name, teacher: teacherId });
        await newClass.save();
        res.status(201).json(newClass);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete a class
router.delete('/:id', async (req, res) => {
    try {
        await Class.findByIdAndDelete(req.params.id);
        res.json({ message: 'Class deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update class name
router.put('/:id', async (req, res) => {
    try {
        const { name } = req.body;
        const updatedClass = await Class.findByIdAndUpdate(req.params.id, { name }, { new: true });
        res.json(updatedClass);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add student to class
router.post('/:id/student', async (req, res) => {
    try {
        const { name, username, password } = req.body;
        const classId = req.params.id;
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newStudent = new Student({
            name,
            username,
            password: hashedPassword,
            classId
        });
        await newStudent.save();
        
        const cls = await Class.findById(classId);
        cls.students.push(newStudent._id);
        await cls.save();
        
        res.status(201).json(newStudent);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add subject to class
router.post('/:id/subject', async (req, res) => {
    try {
        const { subject } = req.body;
        const cls = await Class.findById(req.params.id);
        if (!cls.subjects.includes(subject)) {
            cls.subjects.push(subject);
            await cls.save();
        }
        res.json(cls);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
