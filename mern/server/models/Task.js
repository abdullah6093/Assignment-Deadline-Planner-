import mongoose from 'mongoose';

const subtaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Milestone title is required'],
      trim: true,
      minlength: [2, 'Milestone title must be at least 2 characters'],
      maxlength: [120, 'Milestone title cannot exceed 120 characters'],
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: false }
);

const taskSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task owner is required'],
      index: true,
    },
    course: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      minlength: [2, 'Course name must be at least 2 characters'],
      maxlength: [120, 'Course name cannot exceed 120 characters'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Assignment title is required'],
      trim: true,
      minlength: [2, 'Assignment title must be at least 2 characters'],
      maxlength: [200, 'Assignment title cannot exceed 200 characters'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
      index: true,
    },
    priority: {
      type: String,
      enum: {
        values: ['high', 'medium', 'low'],
        message: 'Priority must be high, medium, or low',
      },
      default: 'medium',
      required: true,
    },
    progress: {
      type: Number,
      min: [0, 'Progress cannot be less than 0%'],
      max: [100, 'Progress cannot exceed 100%'],
      default: 0,
    },
    status: {
      type: String,
      enum: {
        values: ['not-started', 'in-progress', 'completed'],
        message: 'Status must be not-started, in-progress, or completed',
      },
      default: 'not-started',
      index: true,
    },
    recurring: {
      type: String,
      enum: {
        values: ['none', 'daily', 'weekly', 'biweekly', 'monthly'],
        message: 'Recurring must be none, daily, weekly, biweekly, or monthly',
      },
      default: 'none',
    },
    estimatedHours: {
      type: Number,
      min: [0, 'Estimated hours cannot be negative'],
      max: [200, 'Estimated hours cannot exceed 200'],
      default: 2,
    },
    subtasks: {
      type: [subtaskSchema],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

taskSchema.pre('save', function syncStatusWithProgress(next) {
  if (this.progress === 100) {
    this.status = 'completed';
  } else if (this.progress > 0 && this.status === 'not-started') {
    this.status = 'in-progress';
  }
  next();
});

taskSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const Task = mongoose.model('Task', taskSchema);
export default Task;
