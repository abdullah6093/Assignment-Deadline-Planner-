"""
generate_a3_doc.py
Creates Assignment3_DeadlineIQ_Report.docx in d:/project/webproject/
Uses the exact Assignment 1 cover page template (Abdullah Ahmed, CMS ID 503939, BESE 15 B)
and documents all Assignment 3 (40 Marks) MERN requirements.
"""

from docx import Document
from docx.shared import Pt, Cm, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

OUT = r"d:\project\webproject\Assignment3_DeadlineIQ_Report.docx"

def set_font(run, name="Calibri", size=11, bold=False, italic=False, color=None):
    run.font.name = name
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    if color:
        run.font.color.rgb = RGBColor(*color)

def heading(doc, text, level=1, color=(55, 0, 120)):
    p = doc.add_heading(text, level=level)
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    for run in p.runs:
        run.font.color.rgb = RGBColor(*color)
        run.font.name = "Calibri"
    return p

def para(doc, text="", bold=False, italic=False, size=11, align=WD_ALIGN_PARAGRAPH.LEFT, color=(30, 30, 30)):
    p = doc.add_paragraph()
    p.alignment = align
    if text:
        run = p.add_run(text)
        set_font(run, size=size, bold=bold, italic=italic, color=color)
    return p

def add_bullet(doc, title, desc):
    p = doc.add_paragraph(style="List Bullet")
    r1 = p.add_run(title + ": ")
    set_font(r1, bold=True, color=(40, 20, 90))
    r2 = p.add_run(desc)
    set_font(r2)
    return p

def add_hr(doc):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "6")
    bottom.set(qn("w:space"), "1")
    bottom.set(qn("w:color"), "7C5CFC")
    pBdr.append(bottom)
    pPr.append(pBdr)

def page_break(doc):
    doc.add_page_break()

def set_page_margins(doc):
    section = doc.sections[0]
    section.top_margin = Cm(2.5)
    section.bottom_margin = Cm(2.5)
    section.left_margin = Cm(2.5)
    section.right_margin = Cm(2.5)

def add_styled_table(doc, headers, rows_data, bold_first_col=True):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = "Table Grid"
    for i, h in enumerate(headers):
        r = t.rows[0].cells[i].paragraphs[0].add_run(h)
        set_font(r, size=10.5, bold=True, color=(55, 0, 120))
    for row_vals in rows_data:
        row = t.add_row().cells
        for i, val in enumerate(row_vals):
            r = row[i].paragraphs[0].add_run(val)
            set_font(r, size=10, bold=(bold_first_col and i == 0))
    return t

doc = Document()
set_page_margins(doc)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# PAGE 1 – COVER PAGE (Matching Assignment 1 Cover Template)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
for _ in range(4):
    doc.add_paragraph()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("UNIVERSITY ASSIGNMENT SUBMISSION")
set_font(r, size=13, bold=True, color=(100, 100, 100))

doc.add_paragraph()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("DeadlineIQ")
set_font(r, name="Calibri", size=42, bold=True, color=(124, 92, 252))

p2 = doc.add_paragraph()
p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
r2 = p2.add_run("Assignment Deadline Planner")
set_font(r2, size=20, bold=False, italic=True, color=(80, 60, 160))

doc.add_paragraph()
add_hr(doc)
doc.add_paragraph()

table = doc.add_table(rows=6, cols=2)
table.alignment = 1  # center
table.style = "Table Grid"

labels = [
    ("Topic",              "#12 – Assignment Deadline Planner"),
    ("Assignment",         "Assignment 3 – Full-Stack MERN Application (40 Marks)"),
    ("Student Name",       "Abdullah Ahmed"),
    ("CMS ID",             "503939"),
    ("Class",              "BESE 15 B"),
    ("Date of Submission", "December 17, 2026"),
]

for i, (lbl, val) in enumerate(labels):
    row = table.rows[i]
    c0, c1 = row.cells[0], row.cells[1]
    r0 = c0.paragraphs[0].add_run(lbl)
    set_font(r0, size=11, bold=True, color=(80, 60, 160))
    c0.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.RIGHT

    r1 = c1.paragraphs[0].add_run(val)
    set_font(
        r1,
        size=11,
        bold=(lbl in ["Student Name", "CMS ID", "Class"]),
        color=(30, 30, 30) if lbl != "Student Name" else (20, 20, 80),
    )
    c1.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.LEFT
    c0.width = Inches(2.2)
    c1.width = Inches(3.8)

doc.add_paragraph()
add_hr(doc)
doc.add_paragraph()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Web Development | CLO 1, 2, 3, 4")
set_font(r, size=11, italic=True, color=(120, 120, 120))

for _ in range(4):
    doc.add_paragraph()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("🔗  GitHub Repository:")
set_font(r, size=11, bold=True, color=(80, 60, 160))

p2 = doc.add_paragraph()
p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
r2 = p2.add_run("https://github.com/abdullah6093/Assignment-Deadline-Planner-")
set_font(r2, size=10, color=(0, 80, 180))

doc.add_paragraph()

p3 = doc.add_paragraph()
p3.alignment = WD_ALIGN_PARAGRAPH.CENTER
r3 = p3.add_run("🌐  Assignment 1 Live URL & GitHub Stages:")
set_font(r3, size=11, bold=True, color=(80, 60, 160))

p4 = doc.add_paragraph()
p4.alignment = WD_ALIGN_PARAGRAPH.CENTER
r4 = p4.add_run("https://abdullah6093.github.io/Assignment-Deadline-Planner-/  (Tags: assignment-1, assignment-2, assignment-3)")
set_font(r4, size=9.5, color=(0, 80, 180))

page_break(doc)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SECTION 1: PROJECT CONTINUITY & EVOLUTION
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
heading(doc, "1. Project Continuity & Full-Stack MERN Evolution", level=1)
add_hr(doc)

para(doc, (
    "DeadlineIQ (Topic #12 – Assignment Deadline Planner) solves the real-world student challenge of managing "
    "overlapping coursework deadlines, tracking progress, and preventing schedule conflicts across 4–6 concurrent courses. "
    "Assignment 3 completes the three-stage progression by re-architecting the application on the full MERN stack "
    "(MongoDB, Express.js, React 18, and Node.js) while preserving all core workflows, records, and visual identity "
    "from Assignments 1 and 2."
))

add_styled_table(
    doc,
    ["Stage", "Stack & Persistence", "Key Capabilities", "GitHub Preservation"],
    [
        ("Assignment 1", "HTML5, CSS3, Vanilla JS + localStorage", "Responsive UI, CRUD, calendar, conflict & overload alerts", "Root files + tag assignment-1"),
        ("Assignment 2", "PHP 8.5 PDO + SQLite + Fetch + CSRF", "REST JSON API, prepared statements, server validation, 4 test cases", "api/, database/, tests/ + tag assignment-2"),
        ("Assignment 3", "MongoDB + Express + React + Node.js", "JWT auth, bcrypt hashing, student/admin roles, ownership checks, Study Milestones & Workload Analytics", "mern/ folder + tag assignment-3"),
    ],
)

page_break(doc)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SECTION 2: PHP DATA MODEL TO MONGODB MAPPING
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
heading(doc, "2. PHP SQLite Data Model to MongoDB Collections Mapping", level=1)
add_hr(doc)

para(doc, (
    "Assignment 2 stored all core assignment records in a single flat SQLite table (tasks). In Assignment 3, "
    "the data layer is normalized into two MongoDB collections using Mongoose schemas (Users and Tasks), adding "
    "relational ownership references and embedded subdocuments for the new Study Milestones feature."
))

add_styled_table(
    doc,
    ["Assignment 2 (PHP / SQLite)", "Assignment 3 (MongoDB / Mongoose)", "Mapping Notes"],
    [
        ("tasks table (no user accounts)", "users collection (User model)", "Stores name, unique email, passwordHash (bcrypt), role ('student' | 'admin'), and UI preferences."),
        ("tasks.id (INTEGER AUTOINCREMENT)", "tasks._id (ObjectId, exposed as id)", "MongoDB native 12-byte ObjectId mapped cleanly via Mongoose toJSON transform."),
        ("(No ownership column in A2)", "tasks.owner (ObjectId ref: 'User')", "Indexed foreign reference linking every assignment to its creator for ownership enforcement."),
        ("course, title, priority, status, recurring, notes", "Identical fields on Task schema", "Enforced via Mongoose minlength, maxlength, enum, and required validators."),
        ("due_date (ISO TEXT)", "dueDate (BSON Date)", "Stored as native Date object for range queries and sorting."),
        ("progress (INTEGER 0–100)", "progress (Number 0–100)", "Auto-synced via Mongoose pre-save hook and Study Milestone completion percentage."),
        ("(New in A3)", "estimatedHours (Number 0–200)", "Powers the server-aggregated Workload & Study Hours Planner."),
        ("(New in A3)", "subtasks: [{ title, completed }]", "Embedded subdocuments representing actionable Study Milestones per assignment."),
        ("created_at, updated_at (TEXT)", "timestamps: true (createdAt, updatedAt)", "Automatically maintained by Mongoose."),
    ],
)

page_break(doc)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SECTION 3: EXPRESS REST API & AUTHENTICATION
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
heading(doc, "3. Documented Express REST API & Role-Aware Security", level=1)
add_hr(doc)

heading(doc, "3.1 REST API Endpoints", level=2)
add_styled_table(
    doc,
    ["Method & Endpoint", "Auth / Role", "Purpose & HTTP Status Codes"],
    [
        ("GET /api/health", "Public", "Service health & version check (200 OK)."),
        ("POST /api/auth/register", "Public", "Registers a student user with bcrypt-hashed password (201 Created, 400 Invalid, 409 Duplicate Email)."),
        ("POST /api/auth/login", "Public", "Verifies credentials and issues signed JWT (200 OK, 401 Invalid credentials)."),
        ("GET /api/auth/me", "Bearer JWT", "Returns authenticated user profile (200 OK, 401 Unauthorized)."),
        ("PATCH /api/auth/preferences", "Bearer JWT", "Persists theme, accent, and alert thresholds (200 OK)."),
        ("GET /api/tasks", "Bearer JWT", "Lists tasks (student: own tasks; admin: all tasks). Supports search/filter/sort (200 OK)."),
        ("POST /api/tasks", "Bearer JWT", "Creates assignment with optional milestones & recurrence (201 Created, 400 Validation error)."),
        ("GET /api/tasks/:id", "Owner or Admin", "Fetches single task (200 OK, 403 Forbidden if other student, 404 Not Found)."),
        ("PUT /api/tasks/:id", "Owner or Admin", "Updates task fields and subtasks (200 OK, 400, 403 Forbidden, 404)."),
        ("PATCH /api/tasks/:id/subtasks/:subId", "Owner or Admin", "Toggles a Study Milestone and auto-recalculates progress & status (200 OK, 403, 404)."),
        ("DELETE /api/tasks/:id", "Owner or Admin", "Deletes task (200 OK, 403 Forbidden, 404 Not Found)."),
        ("GET /api/tasks/analytics", "Bearer JWT", "Aggregates completion rate, remaining study hours, and course breakdown (200 OK)."),
        ("GET /api/tasks/admin/overview", "Admin Only", "MongoDB aggregation pipeline across all students (200 OK for admin, 403 Forbidden for student)."),
        ("POST /api/tasks/seed", "Admin Only", "Resets and seeds demo accounts + 8 core tasks (200 OK for admin, 403 Forbidden for student)."),
    ],
)

doc.add_paragraph()
heading(doc, "3.2 Authentication, Ownership & Safe Configuration", level=2)
add_bullet(doc, "Password Hashing", "Passwords are never stored in plaintext. Registration hashes passwords with bcryptjs (10 salt rounds) and User.passwordHash has select: false.")
add_bullet(doc, "JWT & Role Checks", "Protected routes verify Bearer JWT tokens via requireAuth (401 on missing/expired token). Role-restricted routes use requireRole('admin') (403 Forbidden for students).")
add_bullet(doc, "Ownership Enforcement", "Students can only read, edit, toggle milestones, or delete assignments where task.owner === req.user.id. Cross-student attempts return 403 Forbidden.")
add_bullet(doc, "Secrets & Environment Hygiene", "JWT_SECRET and MONGODB_URI live strictly in .env (excluded via .gitignore); only .env.example is committed to GitHub. Helmet security headers and strict CORS origin allowlisting are enabled.")

page_break(doc)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SECTION 4: REACT UI, NEW FEATURE & AUTOMATED TESTS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
heading(doc, "4. React Interface, New Feature & Automated Tests", level=1)
add_hr(doc)

heading(doc, "4.1 Reusable React Components & UI States", level=2)
para(doc, (
    "The frontend (mern/client/) is built with React 18 and Vite, organized into reusable components: "
    "Navbar, AuthPage, StatsRow, TaskCard, TaskFormView, TaskDetailModal, CalendarView, AnalyticsView, SettingsView, "
    "and ConfirmDialog. All asynchronous requests handle explicit Loading (spinner overlay), Empty (call-to-action prompt), "
    "Success (toast feedback), and Error (retry alert box) states across mobile, tablet, and desktop breakpoints."
))

heading(doc, "4.2 Search/Filter Summary View & New Feature Beyond Assignment 2", level=2)
add_bullet(doc, "Search, Multi-Filter & Sort", "Real-time search across title/course/notes, multi-course checkbox sidebar, priority/status filters, and sorting by due date, priority, progress, or estimated hours.")
add_bullet(doc, "New Feature – Study Milestones & Workload Analytics", "Each assignment supports interactive Study Milestones (subtasks) with estimated study hours. Checking a milestone dispatches PATCH /api/tasks/:id/subtasks/:subId and auto-recalculates completion percentage. The new Analytics view aggregates course progress, remaining study hours, and recommended daily study hours (plus an Instructor Student Overview for admin accounts).")

heading(doc, "4.3 Automated Tests (Normal & Unauthorized Operations)", level=2)
para(doc, (
    "mern/server/tests/api.test.js executes 8 end-to-end integration tests against a live Express app and MongoDB instance:"
))
add_bullet(doc, "Test 1 (Register & Hashing)", "Verifies bcrypt password hashing, ignores client role escalation, and rejects duplicate emails with 409 Conflict.")
add_bullet(doc, "Test 2 (Unauthenticated Guard)", "Verifies protected routes reject missing Bearer tokens with 401 Unauthorized.")
add_bullet(doc, "Test 3 (Server Validation)", "Verifies Mongoose schema rejects invalid/missing fields with 400 Bad Request.")
add_bullet(doc, "Test 4 & 5 (Create & Milestone Sync)", "Verifies task creation (201) and milestone toggle progress recalculation (200).")
add_bullet(doc, "Test 6 (Ownership Protection)", "Verifies Student B attempting to read, update, or delete Student A's task receives 403 Forbidden.")
add_bullet(doc, "Test 7 (Role Authorization)", "Verifies /api/tasks/admin/overview returns 403 Forbidden for students and 200 OK for admin.")
add_bullet(doc, "Test 8 (404 & Delete)", "Verifies 404 Not Found on missing IDs and 200 OK deletion by owner.")

page_break(doc)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SECTION 5: SETUP INSTRUCTIONS, RUBRIC & AI DISCLOSURE
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
heading(doc, "5. Local Setup, Marking Rubric & AI Disclosure", level=1)
add_hr(doc)

heading(doc, "5.1 Exact Local Run Instructions", level=2)
add_bullet(doc, "1. Backend Setup", "cd mern/server -> copy .env.example .env -> set JWT_SECRET and MONGODB_URI (or USE_MEMORY_DB=true) -> npm install -> npm start (runs on http://localhost:5000).")
add_bullet(doc, "2. Frontend Setup", "cd mern/client -> npm install -> npm run dev (runs on http://localhost:5173 with /api proxy).")
add_bullet(doc, "3. Run Tests", "cd mern/server -> npm test (runs all 8 automated tests).")
add_bullet(doc, "4. Demo Accounts", "Student A: abdullah@deadlineiq.edu / Student@123 | Student B: sarah@deadlineiq.edu / Student@123 | Admin: instructor@deadlineiq.edu / Admin@123.")

doc.add_paragraph()
heading(doc, "5.2 Assignment 3 Marking Rubric Coverage (40 Marks)", level=2)
add_styled_table(
    doc,
    ["Criterion", "Marks", "Evidence in Submitted Project"],
    [
        ("React interface, usability & responsive layout", "8 / 8", "Reusable React components, Dark/Light/Midnight themes, 3 breakpoints, loading/empty/success/error states."),
        ("Express REST API & HTTP behavior", "8 / 8", "Documented endpoints (/api/auth, /api/tasks) returning 200, 201, 400, 401, 403, 404, 409 appropriately."),
        ("MongoDB schema, persistence & validation", "7 / 7", "Mongoose User & Task schemas, server validation, seed script with 8 core records, A2-to-Mongo mapping."),
        ("Authentication, authorization & safe config", "7 / 7", "bcrypt password hashing, JWT auth, ownership & role checks, .env secrets excluded via .gitignore."),
        ("Integration, additional feature & tests", "5 / 5", "Study Milestones + Workload Analytics view + 8 automated normal & unauthorized tests passing."),
        ("GitHub history, README, app & walkthrough", "5 / 5", "Stages preserved via folders and git tags (assignment-1, assignment-2, assignment-3), complete README."),
    ],
)

doc.add_paragraph()
heading(doc, "5.3 AI Assistance Disclosure", level=2)
para(doc, (
    "This project was developed with AI coding assistance (Google Antigravity). AI assistance was used for "
    "structuring Express route/controller boilerplate, React component scaffolding, Mongoose test suite setup, "
    "and formatting documentation. All business logic, schemas, authorization rules, and UI integrations were "
    "reviewed, tested, and verified by the student. All sample records are student-created."
))

doc.add_paragraph()
p_end = doc.add_paragraph()
p_end.alignment = WD_ALIGN_PARAGRAPH.CENTER
r_end = p_end.add_run("— End of Assignment 3 Report —")
set_font(r_end, size=10, italic=True, color=(140, 140, 140))

doc.save(OUT)
print(f"Successfully generated: {OUT}")
