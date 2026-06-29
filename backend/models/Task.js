import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true, index: true },
    title: { type: String, required: true },
    notes: { type: String, default: '' },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'done'],
      default: 'todo',
    },
    deadline: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

taskSchema.index({ uid: 1, createdAt: -1 });

export const Task = mongoose.model('Task', taskSchema);
export default Task;
