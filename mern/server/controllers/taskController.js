import mongoose from 'mongoose';
import Task from '../models/Task.js';
import { seedDatabase } from '../utils/seedData.js';

function isOwnerOrAdmin(task, user) {
  const ownerId = task.owner?._id ? task.owner._id.toString() : task.owner.toString();
  return ownerId === user.id || user.role === 'admin';
}

function validateSubtasksInput(subtasks) {
  if (!Array.isArray(subtasks)) return [];
  return subtasks
    .filter((s) => s && typeof s.title === 'string' && s.title.trim().length >= 2)
    .map((s) => ({
      title: s.title.trim().slice(0, 120),
      completed: Boolean(s.completed),
    }));
}

export async function getTasks(req, res, next) {
  try {
    const query = {};

    // Role-aware scoping: students see their own tasks; admin can see all or filter by owner
    if (req.user.role !== 'admin') {
      query.owner = req.user.id;
    } else if (req.query.owner && mongoose.isValidObjectId(req.query.owner)) {
      query.owner = req.query.owner;
    }

    if (req.query.course && req.query.course !== 'all') {
      query.course = String(req.query.course).trim();
    }
    if (req.query.priority && ['high', 'medium', 'low'].includes(req.query.priority)) {
      query.priority = req.query.priority;
    }
    if (req.query.status && ['not-started', 'in-progress', 'completed'].includes(req.query.status)) {
      query.status = req.query.status;
    }
    if (req.query.search && String(req.query.search).trim()) {
      const term = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(term, 'i');
      query.$or = [{ title: regex }, { course: regex }, { notes: regex }];
    }

    let sortObj = { dueDate: 1 };
    if (req.query.sort === 'progress') sortObj = { progress: -1 };
    else if (req.query.sort === 'created') sortObj = { createdAt: -1 };
    else if (req.query.sort === 'hours') sortObj = { estimatedHours: -1 };

    const tasks = await Task.find(query)
      .populate('owner', 'name email role')
      .sort(sortObj);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getTaskById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, error: 'Invalid task ID format.' });
    }

    const task = await Task.findById(req.params.id).populate('owner', 'name email role');
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found.' });
    }

    if (!isOwnerOrAdmin(task, req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: You do not have permission to view another student\'s assignment.',
      });
    }

    return res.status(200).json({ success: true, task });
  } catch (err) {
    return next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const {
      course,
      title,
      dueDate,
      priority = 'medium',
      progress = 0,
      status = 'not-started',
      recurring = 'none',
      estimatedHours = 2,
      subtasks = [],
      notes = '',
    } = req.body;

    if (!dueDate || Number.isNaN(new Date(dueDate).getTime())) {
      return res.status(400).json({ success: false, error: 'A valid dueDate is required.' });
    }

    const cleanSubtasks = validateSubtasksInput(subtasks);
    const computedProgress = cleanSubtasks.length > 0 && progress === 0
      ? Math.round((cleanSubtasks.filter((s) => s.completed).length / cleanSubtasks.length) * 100)
      : Number(progress);

    const task = await Task.create({
      owner: req.user.id,
      course,
      title,
      dueDate: new Date(dueDate),
      priority,
      progress: computedProgress,
      status,
      recurring,
      estimatedHours: Number(estimatedHours),
      subtasks: cleanSubtasks,
      notes,
    });

    // Optional recurring occurrences (2 additional occurrences, matching A1/A2 feature)
    const recurringOffsets = { weekly: 7, biweekly: 14, monthly: 30, daily: 1 };
    const offsetDays = recurringOffsets[recurring];
    if (offsetDays) {
      const extras = [];
      for (let i = 1; i <= 2; i += 1) {
        const nextDue = new Date(dueDate);
        nextDue.setDate(nextDue.getDate() + offsetDays * i);
        extras.push({
          owner: req.user.id,
          course,
          title,
          dueDate: nextDue,
          priority,
          progress: 0,
          status: 'not-started',
          recurring,
          estimatedHours: Number(estimatedHours),
          subtasks: cleanSubtasks.map((s) => ({ title: s.title, completed: false })),
          notes: `[Recurring] ${notes}`.slice(0, 1000),
        });
      }
      await Task.insertMany(extras);
    }

    const populated = await Task.findById(task._id).populate('owner', 'name email role');
    return res.status(201).json({
      success: true,
      message: 'Assignment created successfully.',
      task: populated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, error: 'Invalid task ID format.' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found.' });
    }

    if (!isOwnerOrAdmin(task, req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: Only the assignment owner or an admin can edit this assignment.',
      });
    }

    const allowedFields = [
      'course',
      'title',
      'dueDate',
      'priority',
      'progress',
      'status',
      'recurring',
      'estimatedHours',
      'notes',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'dueDate') {
          const parsed = new Date(req.body.dueDate);
          if (Number.isNaN(parsed.getTime())) {
            return res.status(400).json({ success: false, error: 'Invalid dueDate format.' });
          }
          task.dueDate = parsed;
        } else {
          task[field] = req.body[field];
        }
      }
    }

    if (req.body.subtasks !== undefined) {
      task.subtasks = validateSubtasksInput(req.body.subtasks);
    }

    await task.save();
    const populated = await Task.findById(task._id).populate('owner', 'name email role');

    return res.status(200).json({
      success: true,
      message: 'Assignment updated successfully.',
      task: populated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function toggleSubtask(req, res, next) {
  try {
    const { id, subId } = req.params;
    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(subId)) {
      return res.status(400).json({ success: false, error: 'Invalid task or milestone ID format.' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found.' });
    }

    if (!isOwnerOrAdmin(task, req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: You do not own this assignment.',
      });
    }

    const subtask = task.subtasks.id(subId);
    if (!subtask) {
      return res.status(404).json({ success: false, error: 'Milestone not found.' });
    }

    subtask.completed = !subtask.completed;
    const doneCount = task.subtasks.filter((s) => s.completed).length;
    task.progress = Math.round((doneCount / task.subtasks.length) * 100);
    task.status =
      task.progress === 100 ? 'completed' : task.progress > 0 ? 'in-progress' : 'not-started';

    await task.save();
    const populated = await Task.findById(task._id).populate('owner', 'name email role');

    return res.status(200).json({
      success: true,
      message: 'Milestone updated and progress recalculated.',
      task: populated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, error: 'Invalid task ID format.' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found.' });
    }

    if (!isOwnerOrAdmin(task, req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: Only the assignment owner or an admin can delete this assignment.',
      });
    }

    await task.deleteOne();
    return res.status(200).json({
      success: true,
      message: 'Assignment deleted successfully.',
      id: req.params.id,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAnalytics(req, res, next) {
  try {
    const matchFilter = req.user.role === 'admin' ? {} : { owner: new mongoose.Types.ObjectId(req.user.id) };
    const tasks = await Task.find(matchFilter).populate('owner', 'name email role');

    const byCourse = {};
    let totalHours = 0;
    let remainingHours = 0;
    let completedCount = 0;

    for (const t of tasks) {
      const hrs = Number(t.estimatedHours || 0);
      const rem = t.status === 'completed' ? 0 : Math.round(hrs * ((100 - t.progress) / 100) * 10) / 10;
      totalHours += hrs;
      remainingHours += rem;
      if (t.status === 'completed') completedCount += 1;

      if (!byCourse[t.course]) {
        byCourse[t.course] = {
          course: t.course,
          total: 0,
          completed: 0,
          highPriority: 0,
          totalProgress: 0,
          remainingHours: 0,
        };
      }
      const entry = byCourse[t.course];
      entry.total += 1;
      if (t.status === 'completed') entry.completed += 1;
      if (t.priority === 'high' && t.status !== 'completed') entry.highPriority += 1;
      entry.totalProgress += t.progress;
      entry.remainingHours = Math.round((entry.remainingHours + rem) * 10) / 10;
    }

    const courseBreakdown = Object.values(byCourse).map((c) => ({
      course: c.course,
      total: c.total,
      completed: c.completed,
      highPriority: c.highPriority,
      avgProgress: Math.round(c.totalProgress / c.total),
      remainingHours: c.remainingHours,
    }));

    return res.status(200).json({
      success: true,
      summary: {
        totalTasks: tasks.length,
        completedTasks: completedCount,
        completionRate: tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0,
        totalEstimatedHours: Math.round(totalHours * 10) / 10,
        remainingHours: Math.round(remainingHours * 10) / 10,
        recommendedDailyHours: Math.round((remainingHours / 7) * 10) / 10,
      },
      courseBreakdown,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminOverview(_req, res, next) {
  try {
    const pipeline = await Task.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'owner',
          foreignField: '_id',
          as: 'ownerInfo',
        },
      },
      { $unwind: '$ownerInfo' },
      {
        $group: {
          _id: '$owner',
          studentName: { $first: '$ownerInfo.name' },
          studentEmail: { $first: '$ownerInfo.email' },
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
          highPriorityOpen: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$priority', 'high'] }, { $ne: ['$status', 'completed'] }] },
                1,
                0,
              ],
            },
          },
          totalHours: { $sum: '$estimatedHours' },
        },
      },
      { $sort: { totalTasks: -1 } },
    ]);

    return res.status(200).json({
      success: true,
      students: pipeline,
    });
  } catch (err) {
    return next(err);
  }
}

export async function reseedEndpoint(_req, res, next) {
  try {
    const result = await seedDatabase({ force: true });
    return res.status(200).json({
      success: true,
      message: 'Database re-seeded with demo users and 8 core assignments.',
      ...result,
    });
  } catch (err) {
    return next(err);
  }
}
