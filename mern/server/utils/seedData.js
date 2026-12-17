import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Task from '../models/Task.js';

export async function seedDatabase({ force = false } = {}) {
  const existingUsers = await User.countDocuments();
  const existingTasks = await Task.countDocuments();

  if (!force && existingUsers > 0 && existingTasks > 0) {
    return { skipped: true, usersCount: existingUsers, tasksCount: existingTasks };
  }

  if (force) {
    await Task.deleteMany({});
    await User.deleteMany({});
  }

  const studentHash = await bcrypt.hash('Student@123', 10);
  const adminHash = await bcrypt.hash('Admin@123', 10);

  const [abdullah, sarah, instructor] = await User.insertMany([
    {
      name: 'Abdullah Ahmed',
      email: 'abdullah@deadlineiq.edu',
      passwordHash: studentHash,
      role: 'student',
    },
    {
      name: 'Sarah Kim',
      email: 'sarah@deadlineiq.edu',
      passwordHash: studentHash,
      role: 'student',
    },
    {
      name: 'Dr.Tariq (Instructor)',
      email: 'instructor@deadlineiq.edu',
      passwordHash: adminHash,
      role: 'admin',
    },
  ]);

  const now = new Date();
  const dFrom = (days, h = 23, m = 59) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(h, m, 0, 0);
    return d;
  };

  // 8 Core Records carried forward from Assignment 1 & Assignment 2
  const sampleTasks = [
    {
      owner: abdullah._id,
      course: 'CS 301 – Data Structures',
      title: 'Linked List Implementation & Analysis Report',
      dueDate: dFrom(2),
      priority: 'high',
      progress: 50,
      status: 'in-progress',
      recurring: 'none',
      estimatedHours: 6,
      subtasks: [
        { title: 'Implement Singly Linked List', completed: true },
        { title: 'Implement Doubly Linked List', completed: true },
        { title: 'Write Big-O Time Complexity Table', completed: false },
        { title: 'Export PDF & Submit on LMS', completed: false },
      ],
      notes: 'Cover singly and doubly linked lists. Include Big-O analysis. Submit PDF via LMS portal.',
    },
    {
      owner: abdullah._id,
      course: 'MTH 201 – Calculus II',
      title: 'Integration Techniques Problem Set',
      dueDate: dFrom(5),
      priority: 'medium',
      progress: 67,
      status: 'in-progress',
      recurring: 'weekly',
      estimatedHours: 4,
      subtasks: [
        { title: 'Integration by Parts (Q1-Q15)', completed: true },
        { title: 'Partial Fractions (Q16-Q30)', completed: true },
        { title: 'Improper Integrals (Q31-Q40)', completed: false },
      ],
      notes: 'Problems 1–40 from Chapter 7. Show all working steps. No calculator allowed.',
    },
    {
      owner: abdullah._id,
      course: 'ENG 110 – Academic Writing',
      title: 'Argumentative Essay – Climate Policy',
      dueDate: dFrom(1),
      priority: 'high',
      progress: 75,
      status: 'in-progress',
      recurring: 'none',
      estimatedHours: 5,
      subtasks: [
        { title: 'Collect 5 peer-reviewed sources', completed: true },
        { title: 'Draft thesis & body paragraphs', completed: true },
        { title: 'Add APA 7th citations', completed: true },
        { title: 'Final proofreading', completed: false },
      ],
      notes: '1500–2000 words, APA 7th edition. Minimum 5 peer-reviewed sources required.',
    },
    {
      owner: abdullah._id,
      course: 'PHY 205 – Classical Mechanics',
      title: 'Lab Report #4 – Projectile Motion',
      dueDate: dFrom(10),
      priority: 'low',
      progress: 33,
      status: 'in-progress',
      recurring: 'none',
      estimatedHours: 3,
      subtasks: [
        { title: 'Plot velocity vs time graphs', completed: true },
        { title: 'Calculate percentage error', completed: false },
        { title: 'Write conclusion with Ali Hassan', completed: false },
      ],
      notes: 'Include error analysis, graphs and conclusion. Lab partner: Ali Hassan.',
    },
    {
      owner: abdullah._id,
      course: 'CS 301 – Data Structures',
      title: 'Binary Search Tree – Coding Assignment',
      dueDate: dFrom(2),
      priority: 'high',
      progress: 0,
      status: 'not-started',
      recurring: 'none',
      estimatedHours: 7,
      subtasks: [
        { title: 'Implement BST insert & search', completed: false },
        { title: 'Implement node deletion cases', completed: false },
        { title: 'Write unit tests & push to GitHub', completed: false },
      ],
      notes: 'Implement insert, delete, search, in-order traversal in Python. Submit on GitHub.',
    },
    {
      owner: abdullah._id,
      course: 'HIS 150 – World History',
      title: 'Reading Summary – Chapter 12 & 13',
      dueDate: dFrom(7),
      priority: 'low',
      progress: 100,
      status: 'completed',
      recurring: 'weekly',
      estimatedHours: 2,
      subtasks: [
        { title: 'Summarize Chapter 12 causes', completed: true },
        { title: 'Summarize Chapter 13 industrial effects', completed: true },
      ],
      notes: 'One-page summary per chapter. Focus on industrial revolution causes and effects.',
    },
    {
      owner: sarah._id,
      course: 'MTH 201 – Calculus II',
      title: 'Midterm Exam Preparation Quiz',
      dueDate: dFrom(3),
      priority: 'medium',
      progress: 50,
      status: 'in-progress',
      recurring: 'none',
      estimatedHours: 3,
      subtasks: [
        { title: 'Review Series & Sequences', completed: true },
        { title: "Practice L'Hopital's Rule problems", completed: false },
      ],
      notes: "Timed online quiz, 45 minutes. Topics: Series, Sequences, L'Hopital's Rule.",
    },
    {
      owner: sarah._id,
      course: 'ENG 110 – Academic Writing',
      title: 'Peer Review – Classmate Draft',
      dueDate: dFrom(1),
      priority: 'medium',
      progress: 0,
      status: 'not-started',
      recurring: 'none',
      estimatedHours: 1.5,
      subtasks: [
        { title: 'Read classmate draft on Turnitin', completed: false },
        { title: 'Fill rubric feedback form', completed: false },
      ],
      notes: "Review classmate's essay draft on Turnitin. Use the provided rubric.",
    },
  ];

  const inserted = await Task.insertMany(sampleTasks);

  return {
    skipped: false,
    usersCount: 3,
    tasksCount: inserted.length,
    demoUsers: [
      { email: abdullah.email, role: abdullah.role },
      { email: sarah.email, role: sarah.role },
      { email: instructor.email, role: instructor.role },
    ],
  };
}
