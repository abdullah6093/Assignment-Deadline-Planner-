# DeadlineIQ – Assignment Deadline Planner

🌐 **Live Demo (A1 Client):** [https://abdullah6093.github.io/Assignment-Deadline-Planner-/](https://abdullah6093.github.io/Assignment-Deadline-Planner-/)

> **Topic #12 | Full-Stack Evolution (Assignments 1, 2 & 3)**  
> **Student:** Abdullah Ahmed (CMS ID: 503939, BESE 15 B)  
> **Course:** Web Development | **Assignment 3 Due:** Friday 11 December 2026 (40 Marks)

---

## 🗂 Three Assignment Stages on GitHub

| Stage | Stack | Location | Git Tag |
|-------|-------|----------|---------|
| **Assignment 1** | HTML5, CSS3, Vanilla JS (`localStorage`) | Root `index.html`, `css/`, `js/` | `assignment-1` |
| **Assignment 2** | PHP 8.5 PDO, SQLite, Fetch, CSRF | Root `api/`, `database/`, `tests/` | `assignment-2` |
| **Assignment 3** | **MongoDB, Express.js, React 18, Node.js** | [`mern/`](mern/README.md) (`mern/server/`, `mern/client/`) | `assignment-3` |

---

## 🚀 Assignment 3 – Full-Stack MERN Application (`mern/`)

Extends DeadlineIQ with a **React 18 + Vite** responsive client, a documented **Express REST API**, and **MongoDB / Mongoose** persistence with JWT authentication, `bcryptjs` password hashing, ownership & role-based authorization (`student` and `admin`), **Study Milestones (Subtasks)**, and a server-aggregated **Workload & Study Hours Analytics** view.

### PHP Data Model → MongoDB Collections Mapping
- **SQLite `tasks` table** → **`users`** collection (`name`, `email`, `passwordHash`, `role`, `preferences`) + **`tasks`** collection (`owner` `ObjectId` ref `User`, `course`, `title`, `dueDate` as BSON `Date`, `priority`, `progress`, `status`, `recurring`, `estimatedHours`, embedded `subtasks: [{ title, completed }]`, `createdAt`, `updatedAt`).

### Quick Start (MERN Local Demo)
```bash
# 1. Backend API
cd mern/server
copy .env.example .env      # Set JWT_SECRET & MONGODB_URI (or USE_MEMORY_DB=true)
npm install
npm start                   # Express API on http://localhost:5000

# 2. Frontend React App (new terminal)
cd mern/client
npm install
npm run dev                 # React UI on http://localhost:5173

# 3. Run Automated API Tests (normal & unauthorized cases)
cd mern/server
npm test
```

See [mern/README.md](mern/README.md) for the complete REST API reference and seeded demo accounts.

---

## 🎯 Assignment 2 Overview & Implementation

Assignment 2 extends DeadlineIQ with server-side persistence, a RESTful JSON endpoint, PDO SQLite database integration, CSRF session protection, and asynchronous UI updates using Fetch and async/await.

### 🌟 Key Enhancements & Rubric Alignment:
1. **End-to-End Workflow & Fetch UI (6 Marks):**
   - The UI communicates with the backend via `fetch()` and `async/await`.
   - Distinct visual states: **Loading spinner**, **Success toasts**, **Empty state**, and **Server error banners** without page reloads.
2. **PHP JSON Endpoint & PDO CRUD (8 Marks):**
   - Full RESTful endpoint (`api/tasks.php`) supporting `GET`, `POST`, `PUT`, `DELETE`.
   - 100% prepared statements (`PDO::prepare`) for all database operations with parameters to eliminate SQL injection.
3. **Server Validation, Output Encoding & Protections (8 Marks):**
   - Server-side data validation (`validateTaskInput`) checking formats, types, and length constraints.
   - Output encoding with `htmlspecialchars` (`ENT_QUOTES | ENT_SUBSTITUTE`, UTF-8).
   - Session-backed CSRF protection (`api/config/security.php`) with header verification (`X-CSRF-Token`).
   - Browser storage (`localStorage`) restricted strictly to non-sensitive preferences (theme, notification days).
4. **Schema, Seed Script & Test Cases (4 Marks):**
   - Clean SQL schema (`database/schema.sql`) and automated database seed script (`api/seed.php`) with 8 student records.
   - Automated test suite (`tests/test_cases.php`) verifying all 4 required edge cases:
     - Case 1: Rejection of missing/invalid required input (400)
     - Case 2: Successful record update via prepared statement (200)
     - Case 3: Rejection of forged/missing CSRF token (403)
     - Case 4: Handling non-existent records (404)
5. **Continuous Project Identity & Documentation (4 Marks):**
   - Retains original visual identity, theme toggling, priority badges, and responsive design.

---

## 🚀 Setup & Running (Local PHP Server)

### Prerequisites
- PHP 8.1+ / 8.5 with `pdo_sqlite` extension enabled (default in standard PHP installations, XAMPP, or Laragon).
- Any modern web browser.

### Start the Application
Run PHP's built-in development server from the project root:

```bash
# Navigate to project folder
cd d:\project\webproject

# Start PHP built-in server
php -S localhost:8000
```

Then visit:
- **Web Application:** `http://localhost:8000/index.html`
- **Automated Test Suite:** `http://localhost:8000/tests/test_cases.php`
- **Re-seed Database:** `http://localhost:8000/api/seed.php?force=1`

---

## 📁 Project Structure

```
webproject/
├── index.html                  # Main responsive single-page application
├── css/
│   └── style.css               # Design tokens, responsive grid, loading/error UI states
├── js/
│   ├── api.js                  # Async Fetch service layer with CSRF token management
│   ├── data.js                 # Settings & preference storage, conflict detection
│   └── app.js                  # UI controllers, async event handlers, DOM bindings
├── api/
│   ├── config/
│   │   ├── database.php        # PDO SQLite connection with auto-init
│   │   └── security.php        # Session security, CSRF validation, output encoding
│   ├── tasks.php               # RESTful JSON endpoint (GET, POST, PUT, DELETE)
│   ├── csrf.php                # CSRF token issuance endpoint
│   └── seed.php                # Database seed script for 8 student records
├── database/
│   ├── schema.sql              # Database table definitions & indices
│   └── deadlineiq.sqlite       # SQLite database file (created automatically)
├── tests/
│   └── test_cases.php          # 4+ automated test cases for rubric verification
├── mern/
│   ├── server/                 # Express REST API, Mongoose models, auth & tests
│   ├── client/                 # React 18 + Vite responsive frontend
│   └── README.md               # MERN setup & API reference
└── README.md                   # Complete documentation, setup guide & rubric mapping
```

---

## 🎯 Assigned Idea & Rule

- **Idea #12:** Assignment Deadline Planner
- **Features:** Course calendars, priority, progress states, recurring tasks, conflict/overload summaries
- **Data Variant:** Each task has a course tag, priority (high/medium/low), a progress slider (0–100%), a status state (not-started/in-progress/completed), and optional recurrence (weekly/bi-weekly/monthly)

---

## 👤 User & Problem Statement

**User:** University student enrolled in 4–6 courses simultaneously  
**Problem:** Managing overlapping assignment deadlines across multiple courses leads to missed submissions, last-minute panic, and poor time distribution  
**Solution:** A single-page deadline planner with visual priority, progress tracking, and automatic conflict detection

---

## 🏗 WDLC Stages

| Stage | Activity |
|-------|----------|
| **Planning** | Defined user persona, core use cases, data model |
| **Analysis** | Identified features: CRUD, filtering, calendar, conflicts |
| **Design** | Wireframed all views; chose dark theme with glassmorphism; defined CSS tokens |
| **Development** | Coded HTML → CSS → JS layer by layer |
| **Testing** | Tested on Chrome, Firefox, mobile viewport; tested empty/invalid inputs |
| **Deployment** | Static files – open `index.html` directly |

---

## 🌐 Client vs. Server Responsibilities

| Concern | Location | Technology |
|---------|----------|-----------|
| UI Rendering | **Client** | HTML + CSS |
| User Interactions | **Client** | Vanilla JavaScript |
| Form Validation | **Client** | JS + HTML5 attributes |
| Data Storage | **Client** | `localStorage` |
| Conflict Detection | **Client** | JS algorithm |
| Theme/Settings | **Client** | `localStorage` |
| REST Persistence (future A2) | **Server** | Would use fetch/JSON API |
| Authentication (future A3) | **Server** | Would use JWT/sessions |

> **Note:** At this stage (Assignment 1) the app is fully client-side. No backend required.

---

## ✅ Features Implemented

### Core (Assignment Requirements)
- [x] Semantic HTML5 structure (header, nav, main, section, article, aside)
- [x] Accessible form with labels, `aria-describedby`, required fields, browser validation
- [x] Custom CSS validation with descriptive error messages
- [x] Flexbox + CSS Grid layout
- [x] 3 media-query breakpoints (desktop 1024px+, tablet 768–1024px, mobile <768px)
- [x] CSS custom properties (design token system)
- [x] Variables, functions, arrays, conditionals, DOM events in JavaScript
- [x] At least 2 meaningful interactions (filter+sort, progress update, conflict check)
- [x] Edge case handling (empty search, invalid dates, no tasks state)
- [x] 8 pre-loaded sample records

### Bonus Features
- [x] Priority-based visual hierarchy (color-coded cards)
- [x] Progress slider with live % display and auto-status sync
- [x] Status states: Not Started / In Progress / Completed
- [x] Recurring task generation (weekly / bi-weekly / monthly)
- [x] Conflict detection (2+ HIGH priority tasks on same day)
- [x] Overload detection (3+ any-priority tasks on same day)
- [x] Calendar view with month navigation and task dots
- [x] Multi-course sidebar filter
- [x] Live search with debounce
- [x] Priority + Status + Sort dropdowns
- [x] Active filter chips display
- [x] Task detail modal
- [x] Delete confirmation dialog
- [x] Toast notifications
- [x] Export to CSV / JSON
- [x] Import from JSON
- [x] Theme switcher (Dark / Light / Midnight Blue)
- [x] Accent color switcher (Violet / Cyan / Rose / Amber)
- [x] Configurable warning days
- [x] localStorage persistence across sessions
- [x] Keyboard navigation (Tab, Enter, Escape, Space)
- [x] ARIA roles and live regions
- [x] Skip-to-main link
- [x] HTML `<meta>` description for SEO

---

## 📊 Sample Data Records

| # | Course | Title | Priority | Status |
|---|--------|-------|----------|--------|
| 1 | CS 301 | Linked List Implementation | High | In Progress |
| 2 | MTH 201 | Integration Techniques Problem Set | Medium | In Progress |
| 3 | ENG 110 | Argumentative Essay – Climate Policy | High | In Progress |
| 4 | PHY 205 | Lab Report #4 – Projectile Motion | Low | In Progress |
| 5 | CS 301 | Binary Search Tree Coding Assignment | High | Not Started |
| 6 | HIS 150 | Reading Summary – Chapter 12 & 13 | Low | Completed |
| 7 | MTH 201 | Midterm Exam Preparation Quiz | Medium | In Progress |
| 8 | ENG 110 | Peer Review – Classmate Draft | Medium | Not Started |

---

## 🧠 JavaScript Concepts Used

- **Variables:** `const`, `let` throughout
- **Functions:** Named functions, arrow functions, closures, factory functions
- **Arrays:** `filter`, `map`, `sort`, `forEach`, `find`, `some`
- **Conditionals:** `if/else`, ternary, `switch`
- **DOM Events:** `click`, `change`, `input`, `submit`, `keydown`, `DOMContentLoaded`
- **DOM Manipulation:** `createElement`, `appendChild`, `innerHTML`, `dataset`, `classList`
- **Form Handling:** Custom validation, `FormData`-style field reading, error display
- **Storage:** `localStorage` read/write/clear
- **Date Handling:** `new Date()`, `toISOString()`, countdown calculation
- **Debounce:** Custom debounce for search input
- **Event Delegation:** Single listener on task grid handles all card buttons
- **ES6+:** Template literals, spread operator, destructuring, default params

---

## ♿ Accessibility

- Semantic HTML5 elements throughout
- All form inputs have associated `<label>`
- Error messages linked via `aria-describedby`
- `role="alert"` and `aria-live="polite"` for dynamic updates
- Modal uses `role="dialog"`, `aria-modal`, `aria-labelledby`
- Focus management on modal open
- Keyboard operable (Tab, Shift+Tab, Enter, Space, Escape)
- Skip-to-main link for screen readers
- Sufficient color contrast
- Progress bars have `role="progressbar"` with `aria-valuenow`

---

## 📱 Responsive Breakpoints

| Breakpoint | Layout |
|------------|--------|
| `> 1024px` (Desktop) | 4-col stats, sidebar + task grid side-by-side |
| `768–1024px` (Tablet) | 2-col stats, narrower sidebar |
| `< 768px` (Mobile) | Single column, hamburger menu, stacked sidebar |
| `< 480px` (Small) | 2-col stats, compressed typography |

---

## 🤖 AI Assistance Disclosure

This project was developed with AI assistance (Google Antigravity / Claude). AI helped with:
- Boilerplate structure suggestions
- CSS design token system layout
- JavaScript utility function patterns

All code was reviewed, understood, and adapted. No full-site templates were used.

---

## 📜 Attribution

- **Fonts:** [Inter](https://fonts.google.com/specimen/Inter) + [Outfit](https://fonts.google.com/specimen/Outfit) from Google Fonts (SIL Open Font License)
- **Icons:** Unicode emoji (no external dependencies)
- **No external CSS frameworks** (pure vanilla CSS)
- **No JavaScript libraries** (pure vanilla JS)
