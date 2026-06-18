# AI Resume & Portfolio Builder

An AI-powered web application designed for students and job seekers to instantly build ATS-optimized resumes, professional cover letters, and live personal portfolio websites tailored to their skills and experiences. 

Powered by **Python Flask**, **SQLite**, and **Google Gemini API** (`gemini-1.5-flash`), this application generates professional career materials based on profile data and provides interactive split-screen workspaces with live previews and vector PDF exports.

---

## 🚀 Key Features

1. **User Accounts & Session Security**: Secure registration and password hashing with PBKDF2. Handles authenticated session cookies.
2. **Dynamic Profile Form**: An interactive workspace where users can add, remove, and update education, work history, projects, certifications, and skills. Fits custom CSS transition effects.
3. **AI ATS Resume Builder**: 
   - Tailors a professional summary using the STAR framework.
   - Generates action-oriented, quantified achievement bullet points.
   - 3 customizable CSS styles: *Modern Slate (Sidebar)*, *Minimalist Classic (Serif)*, and *Tech Innovator (Grid)*.
4. **AI Cover Letter Writer**: Crafts tailored cover letters for a specific job title, company, and description.
5. **AI Portfolio Website Generator**: 
   - Generates custom about and contact copy for personal portfolios.
   - 3 built-in themes: *Dark Cyber*, *Glassmorphic Light*, and *Minimalist Corporate*.
   - **Live Public URL**: Instantly publishes a responsive website at `/portfolio/<slug>` to share with recruiters.
6. **Dark/Light Mode**: Full CSS HSL-color variables system for switching themes dynamically.
7. **Saved History**: Review, edit, preview, and download past generated materials.
8. **Vector PDF Export**: Triggers specialized CSS print rules for clean, searchable, vector-text PDF resumes.

---

## 📁 Folder Structure

```
ai_resume_portfolio_builder/
├── backend/
│   ├── __init__.py           # Flask app package indicator
│   ├── app.py                # Main Flask server configurations & routing
│   ├── models.py             # SQLite database schemas (SQLAlchemy)
│   ├── database.py           # Database instance config (prevent circular imports)
│   ├── auth.py               # Authentication API endpoints Blueprint
│   ├── api.py                # Profile & AI Generator API endpoints Blueprint
│   ├── gemini_service.py     # Google Gemini API & mock service layer
│   └── tests/
│       └── test_app.py       # Python automated unit testing suite
├── frontend/
│   ├── static/
│   │   ├── css/
│   │   │   ├── dashboard.css # Dashboard panels, variables, & theme transitions
│   │   │   └── templates.css # Designs for resumes and portfolios
│   │   └── js/
│   │       ├── api.js        # REST API request helpers
│   │       ├── auth.js       # Auth forms controller
│   │       └── app.js        # Dynamic UI controller & HTML generator
│   └── templates/
│       ├── index.html        # Single Page Application dashboard shell
│       └── portfolio.html    # Server-rendered public live portfolios
├── requirements.txt          # Python dependency list
├── .env                      # Local environment configurations (ignored in git)
└── README.md                 # Project documentation
```

---

## 💾 Database Schema

The SQLite database (`instance/database.db`) uses four tables managed via SQLAlchemy models:

```mermaid
erDiagram
    User ||--o| Profile : "has"
    User ||--o{ ResumeHistory : "creates"
    User ||--o{ CoverLetterHistory : "creates"
    User ||--o{ PortfolioData : "publishes"

    User {
        int id PK
        string username
        string email
        string password_hash
        datetime created_at
    }
    Profile {
        int id PK
        int user_id FK
        string full_name
        string email
        string phone_number
        text career_objective
        text skills "JSON Array"
        text education "JSON Array"
        text work_experience "JSON Array"
        text projects "JSON Array"
        text certifications "JSON Array"
    }
    ResumeHistory {
        int id PK
        int user_id FK
        string template_style
        text generated_content "JSON Object"
        datetime created_at
    }
    CoverLetterHistory {
        int id PK
        int user_id FK
        string recipient_name
        string company_name
        string job_title
        text body_text
        datetime created_at
    }
    PortfolioData {
        int id PK
        int user_id FK
        string theme
        string slug "Unique Slug"
        text about_text
        text projects_content "JSON Array"
        text skills_content "JSON Array"
        text contact_info "JSON Object"
        datetime created_at
    }
```

---

## 🛠️ Installation & Setup Guide

Follow these steps to run the application on your local machine:

### Prerequisites
- **Python 3.8+** installed.
- A **Google Gemini API Key** (optional, mock mode will run automatically if key is not provided). Get a key from the [Google AI Studio](https://aistudio.google.com/).

### 1. Clone the project and navigate to it:
```bash
cd C:\Users\Nitheesh\.gemini\antigravity\scratch\ai_resume_portfolio_builder
```

### 2. Create and activate a Python Virtual Environment:
**Windows (PowerShell):**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```
**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Python dependencies:
```bash
pip install -r requirements.txt
```

### 4. Setup Environment Variables:
Rename the `.env` template file or create a `.env` in the root folder with:
```env
FLASK_SECRET_KEY=generate_your_own_secret_key_string
GEMINI_API_KEY=your_actual_google_gemini_api_key
```
*(If you leave `GEMINI_API_KEY` as blank or the placeholder, the application will run in **Local Mock Mode**, allowing you to test the profile, templates, previews, history, and pages with predefined AI mock outputs without calling the real Gemini endpoints).*

### 5. Run the server:
```bash
python -m backend.app
```
By default, the server runs on `http://127.0.0.1:5000`.

---

## 🧪 Running Automated Tests

Run the backend unit-test suite using Python's built-in `unittest` runner:
```bash
python -m unittest backend/tests/test_app.py
```

---

## 🔌 API Endpoints Reference

### Authentication Blueprint (`/api/auth`)
- `POST /register`: Create a new user account (returns user details and sets session cookie).
- `POST /login`: Logs in a user with username/email and password.
- `POST /logout`: Ends the user session.
- `GET /user`: Returns user information if currently logged in.

### Workspace & AI Generator Blueprint (`/api`)
- `GET /profile`: Fetch the current user's profile details.
- `PUT /profile` or `POST /profile`: Save or update profile data (skills list, education arrays, etc.).
- `POST /resume/generate`: Generates an ATS-friendly resume using Gemini, saves it to database, and returns the compiled object.
- `GET /resume/history`: Returns all past generated resumes.
- `GET /resume/history/<id>`: Returns details of a specific saved resume.
- `DELETE /resume/history/<id>`: Deletes a resume from history.
- `POST /cover-letter/generate`: Generates a custom cover letter based on company, job title, and description.
- `GET /cover-letter/history`: Fetch cover letter history list.
- `DELETE /cover-letter/history/<id>`: Delete a cover letter.
- `POST /portfolio/generate`: Generates a hosted portfolio website copywriting block and details.
- `GET /portfolio/my`: Fetches current portfolio.
- `DELETE /portfolio/my`: Deletes current portfolio.

### Public Portfolios (Main App)
- `GET /portfolio/<slug>`: Renders the public-facing hosted portfolio website.
