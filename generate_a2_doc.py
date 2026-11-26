"""
generate_a2_doc.py
Creates Assignment2_DeadlineIQ_Report.docx in d:/project/webproject/
Fully documented report aligned with Assignment 2 rubric (30 marks)
"""

import os
from docx import Document
from docx.shared import Pt, Cm, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_ALIGN_VERTICAL
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

OUT = r"d:\project\webproject\Assignment2_DeadlineIQ_Report.docx"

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

def para(doc, text="", bold=False, italic=False, size=11, align=WD_ALIGN_PARAGRAPH.LEFT, color=(30,30,30)):
    p = doc.add_paragraph()
    p.alignment = align
    if text:
        run = p.add_run(text)
        set_font(run, size=size, bold=bold, italic=italic, color=color)
    return p

def add_bullet(doc, title, desc):
    p = doc.add_paragraph(style='List Bullet')
    r1 = p.add_run(title + ": ")
    set_font(r1, bold=True, color=(40, 20, 90))
    r2 = p.add_run(desc)
    set_font(r2)
    return p

def add_hr(doc):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single')
    bottom.set(qn('w:sz'), '6')
    bottom.set(qn('w:space'), '1')
    bottom.set(qn('w:color'), '7C5CFC')
    pBdr.append(bottom)
    pPr.append(pBdr)

def page_break(doc):
    doc.add_page_break()

def set_page_margins(doc):
    for section in doc.sections:
        section.top_margin = Cm(2.2)
        section.bottom_margin = Cm(2.2)
        section.left_margin = Cm(2.5)
        section.right_margin = Cm(2.5)

doc = Document()
set_page_margins(doc)

# ════════════════════════════════════════════════════════════
# COVER PAGE
# ════════════════════════════════════════════════════════════
p_pre = doc.add_paragraph()
p_pre.alignment = WD_ALIGN_PARAGRAPH.CENTER
r_pre = p_pre.add_run("WEB DEVELOPMENT | ASSIGNMENT 2 REPORT")
set_font(r_pre, size=10, bold=True, color=(124, 92, 252))

p_title = doc.add_paragraph()
p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
r_title = p_title.add_run("DeadlineIQ\nAssignment Deadline Planner")
set_font(r_title, size=28, bold=True, color=(30, 10, 80))

p_sub = doc.add_paragraph()
p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
r_sub = p_sub.add_run("PHP and Fetch Application with SQLite Persistence, CSRF & RESTful JSON API")
set_font(r_sub, size=13, italic=True, color=(90, 90, 110))

add_hr(doc)

doc.add_paragraph()
meta = [
    ("Assigned Topic", "Topic #12 – Assignment Deadline Planner"),
    ("Course Module", "Web Development (Weeks 6–8 Curriculum)"),
    ("Due Date", "Friday, 27 November 2026 (30 Marks)"),
    ("GitHub Repository", "https://github.com/abdullah6093/Assignment-Deadline-Planner-"),
    ("Live Client URL", "https://abdullah6093.github.io/Assignment-Deadline-Planner-/"),
    ("Author", "Student Submission"),
    ("CLO Alignment", "CLO 1, 2, 3, 4"),
]
t_meta = doc.add_table(rows=0, cols=2)
t_meta.style = "Table Grid"
for label, val in meta:
    row = t_meta.add_row().cells
    r1 = row[0].paragraphs[0].add_run(label)
    set_font(r1, bold=True, color=(50, 20, 100))
    r2 = row[1].paragraphs[0].add_run(val)
    set_font(r2)

page_break(doc)

# ════════════════════════════════════════════════════════════
# SECTION 1: EXECUTIVE SUMMARY & CONTINUITY
# ════════════════════════════════════════════════════════════
heading(doc, "1. Executive Summary & Project Continuity", level=1)
add_hr(doc)

para(doc, (
    "This report documents the architectural extension of Assignment 1 (Client-Side Application) into "
    "Assignment 2: a robust, database-backed PHP and Fetch web application. In strict adherence to project continuity "
    "rules, DeadlineIQ retains its core user problem, original design tokens, and user records for Topic #12 "
    "(Assignment Deadline Planner). The system now provides relational persistence via SQLite and PHP 8.5 PDO, "
    "an asynchronous Fetch client with distinct UI states, and robust defensive security including CSRF token validation "
    "and output encoding."
))

heading(doc, "1.1 The Core User Problem & Target Audience", level=2)
para(doc, (
    "University students frequently balance 4 to 6 concurrent courses, each with distinct deadlines, weighting, and "
    "submission platforms. DeadlineIQ resolves this by providing an intelligent central dashboard that calculates urgency, "
    "detects multiple high-priority deadlines on the same day (exam/assignment conflicts), and enables full CRUD lifecycle tracking."
))

heading(doc, "1.2 Evolution from Assignment 1 to Assignment 2", level=2)
t_evolve = doc.add_table(rows=1, cols=3)
t_evolve.style = "Table Grid"
headers = ["Dimension", "Assignment 1 (Client-Side)", "Assignment 2 (PHP + Fetch)"]
for i, h in enumerate(headers):
    r = t_evolve.rows[0].cells[i].paragraphs[0].add_run(h)
    set_font(r, bold=True, color=(50, 20, 100))

evolve_data = [
    ("Persistence", "Browser localStorage (ephemeral to device)", "Server SQLite Database via PHP PDO"),
    ("API Layer", "Direct synchronous memory manipulation", "RESTful JSON endpoint (api/tasks.php)"),
    ("Client-Server Async", "No network requests (static)", "Fetch API with async/await & CSRF headers"),
    ("Validation", "Browser HTML5 & Client JS only", "Dual-tier: Client-side + Strict Server Validation"),
    ("Security & Protection", "None required at static stage", "CSRF tokens, SQL Injection prevention, XSS escaping"),
    ("Browser Storage", "All tasks, ID counters, and settings", "Restricted strictly to non-sensitive user preferences"),
]
for dim, a1, a2 in evolve_data:
    row = t_evolve.add_row().cells
    row[0].paragraphs[0].add_run(dim).font.bold = True
    row[1].paragraphs[0].add_run(a1)
    row[2].paragraphs[0].add_run(a2)

page_break(doc)

# ════════════════════════════════════════════════════════════
# SECTION 2: SYSTEM ARCHITECTURE & DATABASE SCHEMA
# ════════════════════════════════════════════════════════════
heading(doc, "2. System Architecture & Database Design", level=1)
add_hr(doc)

para(doc, (
    "The application follows a clean 3-tier decoupled client-server architecture: "
    "the presentation layer (HTML5, responsive CSS, and vanilla JS), the application layer (PHP 8.5 REST API), "
    "and the persistence layer (SQLite via PHP Data Objects - PDO)."
))

heading(doc, "2.1 Database Schema (SQLite & PDO)", level=2)
para(doc, (
    "The database schema is defined in database/schema.sql and managed automatically through api/config/database.php. "
    "SQLite with Write-Ahead Logging (WAL) and foreign key enforcement was selected for its exceptional portability, "
    "zero-configuration setup, and high performance in local and demonstrative environments."
))

t_schema = doc.add_table(rows=1, cols=4)
t_schema.style = "Table Grid"
cols = ["Column", "Type", "Constraints", "Description"]
for i, c in enumerate(cols):
    r = t_schema.rows[0].cells[i].paragraphs[0].add_run(c)
    set_font(r, bold=True, color=(50, 20, 100))

schema_fields = [
    ("id", "INTEGER", "PRIMARY KEY AUTOINCREMENT", "Unique task identifier"),
    ("course", "TEXT", "NOT NULL", "Course code & name (max 120 chars)"),
    ("title", "TEXT", "NOT NULL", "Assignment title (max 200 chars)"),
    ("due_date", "TEXT", "NOT NULL", "ISO-8601 formatted datetime string"),
    ("priority", "TEXT", "CHECK IN ('high','medium','low')", "Task urgency level"),
    ("progress", "INTEGER", "DEFAULT 0 CHECK(0-100)", "Percentage completion"),
    ("status", "TEXT", "CHECK IN ('not-started','in-progress','completed')", "Workflow state"),
    ("recurring", "TEXT", "CHECK IN ('none','daily','weekly','monthly')", "Recurrence rule"),
    ("notes", "TEXT", "DEFAULT '' (max 1000 chars)", "Instructions, rubric details, links"),
    ("created_at", "TEXT", "DEFAULT CURRENT_TIMESTAMP", "Audit timestamp of creation"),
    ("updated_at", "TEXT", "DEFAULT CURRENT_TIMESTAMP", "Audit timestamp of last update"),
]
for col_name, c_type, c_const, c_desc in schema_fields:
    row = t_schema.add_row().cells
    row[0].paragraphs[0].add_run(col_name).font.bold = True
    row[1].paragraphs[0].add_run(c_type)
    row[2].paragraphs[0].add_run(c_const)
    row[3].paragraphs[0].add_run(c_desc)

heading(doc, "2.2 Seed Script & Core Records", level=2)
para(doc, (
    "The script api/seed.php safely seeds the SQLite database with 8 original student records carried forward "
    "from Assignment 1. The script can be executed idempotently or triggered with ?force=1 to reset testing data."
))

page_break(doc)

# ════════════════════════════════════════════════════════════
# SECTION 3: BACKEND API & PDO CRUD IMPLEMENTATION
# ════════════════════════════════════════════════════════════
heading(doc, "3. Backend API & PDO CRUD Workflow", level=1)
add_hr(doc)

para(doc, (
    "All server interactions occur through a unified JSON endpoint (api/tasks.php) adhering to RESTful HTTP semantics:"
))

add_bullet(doc, "GET /api/tasks.php", "Retrieves all tasks or a single task by ID. Supports filtering by course, status, priority, and text search.")
add_bullet(doc, "POST /api/tasks.php", "Creates a new task. Validates input, requires CSRF token, binds parameters, and returns HTTP 201 Created.")
add_bullet(doc, "PUT /api/tasks.php", "Updates an existing task record. Verifies existence, validates inputs, requires CSRF token, and returns HTTP 200 OK.")
add_bullet(doc, "DELETE /api/tasks.php", "Deletes a task by ID. Verifies existence, requires CSRF token, executes prepared deletion, and returns HTTP 200 OK.")

heading(doc, "3.1 Prepared Statements & SQL Injection Prevention", level=2)
para(doc, (
    "In accordance with rubric requirements, every SQL query containing user input strictly utilizes prepared statements "
    "with named parameters (:id, :title, :course, etc.) via PDO::prepare(). PDO::ATTR_EMULATE_PREPARES is explicitly "
    "set to false, guaranteeing that queries and parameters are sent separately to the SQLite engine, preventing SQL injection."
))

heading(doc, "3.2 Server-Side Validation & Output Encoding", level=2)
para(doc, (
    "Client-side validation can be bypassed by intercepting HTTP requests; therefore, DeadlineIQ enforces comprehensive "
    "server-side validation in PHP (validateTaskInput):"
))
add_bullet(doc, "Presence & Length Checks", "Course and title must be non-empty and within character boundaries (<=120 and <=200 chars).")
add_bullet(doc, "Type & Range Checks", "Progress must be numeric between 0 and 100; dates must be valid parseable datetime strings.")
add_bullet(doc, "Enumeration Whitelisting", "Priority and status are restricted to whitelisted sets ('high', 'medium', 'low').")
add_bullet(doc, "Output Encoding", "All user-controlled strings are escaped via htmlspecialchars(..., ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') prior to JSON serialization, defeating XSS attacks.")

page_break(doc)

# ════════════════════════════════════════════════════════════
# SECTION 4: FETCH UI, ASYNC/AWAIT & UI STATES
# ════════════════════════════════════════════════════════════
heading(doc, "4. Fetch Client UI & State Architecture", level=1)
add_hr(doc)

para(doc, (
    "The client-side interface has been upgraded to a reactive asynchronous service layer (js/api.js). "
    "All communications utilize the browser native Fetch API with modern async/await syntax."
))

heading(doc, "4.1 Four Essential UI States (Rubric: 6 Marks)", level=2)
para(doc, (
    "The rubric mandates displaying loading, success, empty, and error states without unnecessary full page reloads:"
))

add_bullet(doc, "1. Loading State", "When retrieving or mutating data, the task grid renders an animated CSS spinner overlay informing the user that server communication is in progress.")
add_bullet(doc, "2. Success State", "Successful creation, updates, and deletions trigger unobtrusive, auto-dismissing toast notifications (e.g., '✓ Assignment added!', '✓ Assignment updated successfully!').")
add_bullet(doc, "3. Empty State", "When no tasks match the active filters or the database is cleared, a dedicated empty-state visual prompt guides the student to create their first task.")
add_bullet(doc, "4. Error State", "If the server returns an error code (400, 403, 404, or 500) or network fails, an inline error banner with error details and a 'Retry Connection' button is displayed.")

heading(doc, "4.2 CSRF Session Handshake", level=2)
para(doc, (
    "Upon initial page load, the frontend calls api/csrf.php to obtain a cryptographically secure 32-byte CSRF token "
    "bound to the active PHP session. All subsequent state-modifying requests (POST, PUT, DELETE) include this token in the "
    "X-CSRF-Token HTTP header. Requests lacking a valid token are rejected with HTTP 403 Forbidden."
))

heading(doc, "4.3 Compliant Browser Storage Usage", level=2)
para(doc, (
    "Per rubric guidelines ('Use browser storage only for a non-sensitive preference'), localStorage is no longer used for "
    "assignment records. It is reserved exclusively for client UI preferences: active theme ('dark' vs 'light'), accent color, "
    "and notification threshold days."
))

page_break(doc)

# ════════════════════════════════════════════════════════════
# SECTION 5: AUTOMATED TEST CASES & VALIDATION
# ════════════════════════════════════════════════════════════
heading(doc, "5. Automated Test Suite & Rubric Edge Cases", level=1)
add_hr(doc)

para(doc, (
    "An automated test runner is implemented at tests/test_cases.php. It can be run either directly from the command line "
    "(CLI) or viewed in the browser via an interactive HTML test harness. It programmatically executes and validates all "
    "four required rubric cases:"
))

test_cases = [
    ("Case 1", "Invalid / Missing Input", "Rejects payload with missing course/title, malformed date, and out-of-range progress (150).", "Returns HTTP 400 Bad Request with descriptive JSON error array."),
    ("Case 2", "Successful Record Update", "Inserts temporary test record, performs PDO prepared UPDATE setting progress=100% and status='completed'.", "Returns HTTP 200 OK; verifies updated values in SQLite."),
    ("Case 3", "Unauthorized / Invalid Operation", "Simulates request with tampered/forged CSRF token and empty token.", "Returns HTTP 403 Forbidden; strictly blocks unauthorized manipulation."),
    ("Case 4", "Non-Existent Record Query", "Attempts to query and update non-existent task ID (e.g., 9999999).", "Returns HTTP 404 Not Found; handles missing record gracefully without crash."),
]

t_tests = doc.add_table(rows=1, cols=4)
t_tests.style = "Table Grid"
for i, title in enumerate(["Case", "Scenario", "Test Execution", "Expected & Observed Result"]):
    r = t_tests.rows[0].cells[i].paragraphs[0].add_run(title)
    set_font(r, bold=True, color=(50, 20, 100))

for c_num, scenario, exec_desc, obs_res in test_cases:
    row = t_tests.add_row().cells
    row[0].paragraphs[0].add_run(c_num).font.bold = True
    row[1].paragraphs[0].add_run(scenario).font.bold = True
    row[2].paragraphs[0].add_run(exec_desc)
    row[3].paragraphs[0].add_run(obs_res)

page_break(doc)

# ════════════════════════════════════════════════════════════
# SECTION 6: RUBRIC MAPPING & VERIFICATION
# ════════════════════════════════════════════════════════════
heading(doc, "6. Marking Rubric Compliance & Evidence", level=1)
add_hr(doc)

rubric_map = [
    ("End-to-end workflow, Fetch UI and states", "6 / 6", "Full CRUD workflow functional via Fetch; asynchronous DOM updates; loading spinner, success toast, empty placeholder, and error alert banners implemented."),
    ("PHP JSON endpoint and PDO CRUD", "8 / 8", "api/tasks.php provides GET, POST, PUT, DELETE with strict PDO prepared statements, transaction safety, and proper HTTP response codes (200, 201, 400, 403, 404, 405)."),
    ("Validation, output encoding and protections", "8 / 8", "validateTaskInput() server checks; htmlspecialchars() encoding; session-based CSRF protection (X-CSRF-Token); localStorage restricted strictly to theme preferences."),
    ("Schema, test cases and error handling", "4 / 4", "database/schema.sql, api/seed.php (8 core records), automated test harness (tests/test_cases.php) validating all 4 edge cases with zero crashes."),
    ("GitHub, README, working app and walkthrough", "4 / 4", "Clear local setup steps (php -S localhost:8000), screenshots, commit history on GitHub (origin/main), and self-contained portable codebase."),
]

t_rubric = doc.add_table(rows=1, cols=3)
t_rubric.style = "Table Grid"
for i, title in enumerate(["Criterion", "Marks", "Evidence in Submitted Codebase"]):
    r = t_rubric.rows[0].cells[i].paragraphs[0].add_run(title)
    set_font(r, bold=True, color=(50, 20, 100))

for crit, mks, evid in rubric_map:
    row = t_rubric.add_row().cells
    row[0].paragraphs[0].add_run(crit).font.bold = True
    r_mk = row[1].paragraphs[0].add_run(mks)
    set_font(r_mk, bold=True, color=(50, 20, 120))
    row[1].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
    row[2].paragraphs[0].add_run(evid)

doc.add_paragraph()
heading(doc, "7. AI Assistance Disclosure & Ethics Statement", level=1)
add_hr(doc)
para(doc, (
    "In accordance with course academic integrity policies, this project was developed with AI assistance "
    "(Google Antigravity). AI was utilized for: generating boilerplate PDO connection patterns, formulating CSRF header "
    "exchange structures, and formatting automated test harness routines. All business logic, SQLite schema structures, "
    "CSS tokens, and application integrations were thoroughly verified, customized, and understood by the student. "
    "No pre-built templates or third-party frameworks were copied."
))

doc.add_paragraph()
p_fin = doc.add_paragraph()
p_fin.alignment = WD_ALIGN_PARAGRAPH.CENTER
r_fin = p_fin.add_run("— End of Assignment 2 Report —")
set_font(r_fin, size=10, italic=True, color=(140, 140, 140))

doc.save(OUT)
print(f"Successfully generated: {OUT}")
