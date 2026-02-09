import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  username: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true
  },
  exams: [{
    name: String,
    marks: {
      type: Map,
      of: Number // subject -> obt
    },
    outOf: {
      type: Map,
      of: Number // subject -> max
    }
  }]
}, { timestamps: true });

const Student = mongoose.model('Student', studentSchema);
export default Student;
