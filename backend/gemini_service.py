import os
import json
import logging
import google.generativeai as genai

logger = logging.getLogger(__name__)

# Try to configure the Gemini SDK
api_key = os.getenv("GEMINI_API_KEY")
is_api_configured = False

if api_key and api_key != "YOUR_GEMINI_API_KEY_HERE":
    try:
        genai.configure(api_key=api_key)
        is_api_configured = True
        logger.info("Gemini API successfully configured.")
    except Exception as e:
        logger.error(f"Failed to configure Gemini API: {str(e)}")
else:
    logger.warning("Gemini API Key not set. Using Mock AI Service for generation.")

def check_ai_status():
    """Returns True if the real Gemini API is configured, False otherwise."""
    global is_api_configured
    # Double check if API key was added dynamically in .env or environment
    if not is_api_configured:
        current_key = os.getenv("GEMINI_API_KEY")
        if current_key and current_key != "YOUR_GEMINI_API_KEY_HERE":
            try:
                genai.configure(api_key=current_key)
                is_api_configured = True
                return True
            except:
                pass
    return is_api_configured

def call_gemini_json(prompt, system_instruction=""):
    """Helper function to call Gemini and return a JSON dictionary."""
    if not check_ai_status():
        raise ValueError("Gemini API Key is missing. Please set your GEMINI_API_KEY in the .env file.")
        
    try:
        model = genai.GenerativeModel(
            model_name="gemini-1.5-flash",
            generation_config={"response_mime_type": "application/json"},
            system_instruction=system_instruction
        )
        response = model.generate_content(prompt)
        # Parse the JSON response
        return json.loads(response.text)
    except Exception as e:
        logger.error(f"Gemini API invocation error: {str(e)}")
        raise e

def call_gemini_text(prompt, system_instruction=""):
    """Helper function to call Gemini and return raw text."""
    if not check_ai_status():
        raise ValueError("Gemini API Key is missing. Please set your GEMINI_API_KEY in the .env file.")
        
    try:
        model = genai.GenerativeModel(
            model_name="gemini-1.5-flash",
            system_instruction=system_instruction
        )
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        logger.error(f"Gemini API invocation error: {str(e)}")
        raise e

def generate_resume_content(profile_data):
    """
    Generate an ATS-friendly, professional resume based on profile data.
    Tailors the career objective and adds quantified, action-oriented achievements for experience/projects.
    """
    if not check_ai_status():
        return generate_mock_resume(profile_data)
        
    system_instruction = (
        "You are an expert ATS (Applicant Tracking System) optimization consultant and professional resume writer. "
        "Your task is to review the user's raw profile data and rewrite it into a highly professional, ATS-compliant resume structure. "
        "You must return a JSON object with the exact keys: 'summary', 'education', 'skills', 'work_experience', 'projects', 'certifications'. "
        "Make sure to:\n"
        "1. Write a strong, executive summary (3-4 sentences) showing professional value.\n"
        "2. Rewrite work experience and project descriptions into action-oriented bullet points starting with strong action verbs (e.g., Developed, Engineered, Optimized, Led) and using the STAR framework (Situation, Task, Action, Result) with metrics/percentages where appropriate.\n"
        "3. Standardize and expand skills into a clean, search-friendly array.\n"
        "4. Standardize education entries and certifications."
    )
    
    prompt = f"Profile data to process:\n{json.dumps(profile_data)}"
    
    try:
        return call_gemini_json(prompt, system_instruction)
    except Exception as e:
        logger.error(f"Failed to generate AI resume, falling back to mock: {str(e)}")
        return generate_mock_resume(profile_data)

def generate_cover_letter(profile_data, company_name, job_title, recipient_name=None, job_description=None):
    """
    Generates a tailored professional cover letter based on user's profile and target job role.
    """
    if not check_ai_status():
        return generate_mock_cover_letter(profile_data, company_name, job_title, recipient_name)
        
    recipient = recipient_name or "Hiring Manager"
    job_desc_clause = f"\nTarget Job Description / Key Requirements:\n{job_description}" if job_description else ""
    
    system_instruction = (
        "You are an expert career advisor and business writer. Write a formal, persuasive cover letter "
        "tailored to the target job and company, highlighting the user's relevant skills and projects. "
        "Ensure it follows standard business letter formatting, sounds natural yet professional, "
        "and links user accomplishments to the company's prospective needs. Keep it under 400 words."
    )
    
    prompt = (
        f"User Profile:\n{json.dumps(profile_data)}\n\n"
        f"Target Company: {company_name}\n"
        f"Target Position: {job_title}\n"
        f"Recipient: {recipient}"
        f"{job_desc_clause}"
    )
    
    try:
        return call_gemini_text(prompt, system_instruction)
    except Exception as e:
        logger.error(f"Failed to generate AI cover letter: {str(e)}")
        return generate_mock_cover_letter(profile_data, company_name, job_title, recipient)

def generate_portfolio_content(profile_data, theme="modern"):
    """
    Generates tailored, engaging content copy for a personal portfolio website.
    """
    if not check_ai_status():
        return generate_mock_portfolio(profile_data, theme)
        
    system_instruction = (
        "You are a premium creative copywriter and web designer. Your goal is to write highly engaging, "
        "compelling web copy for the user's personal portfolio website. "
        "You must return a JSON object with the exact keys: 'headline', 'subheadline', 'about_me', 'projects', 'skills', 'contact_cta'.\n"
        "Ensure the language is active, fits a portfolio style, and presents their technical capability in an exciting way."
    )
    
    prompt = f"Profile data:\n{json.dumps(profile_data)}\nTheme requested: {theme}"
    
    try:
        return call_gemini_json(prompt, system_instruction)
    except Exception as e:
        logger.error(f"Failed to generate AI portfolio, falling back: {str(e)}")
        return generate_mock_portfolio(profile_data, theme)


# --- MOCK FALLBACK SERVICES (Provides beautiful, pre-formatted outputs for offline/test mode) ---

def generate_mock_resume(profile):
    """Generates structured fallback mock data formatted like the Gemini output."""
    full_name = profile.get('full_name', 'Student')
    skills = profile.get('skills', ['Python', 'SQL', 'Git', 'JavaScript'])
    
    summary = (
        f"Highly motivated and detail-oriented professional with a strong foundation in {', '.join(skills[:3])}. "
        f"Possesses hands-on project experience building responsive and efficient applications. "
        f"Demonstrated ability to solve complex problems, collaborate effectively in teams, and adapt to new technologies quickly. "
        f"Eager to leverage technical skills in a challenging internship or entry-level software engineering role."
    )
    
    # Process work experiences into professional bullets
    work_exp = []
    for exp in profile.get('work_experience', []):
        work_exp.append({
            'company': exp.get('company', 'Tech Solutions Inc.'),
            'role': exp.get('role', 'Software Intern'),
            'start_date': exp.get('start_date', 'Jun 2025'),
            'end_date': exp.get('end_date', 'Present'),
            'bullet_points': [
                f"Collaborated with developers to design and implement new features using {', '.join(skills[:2])}.",
                "Developed robust and clean API endpoints, improving server response times by 15%.",
                "Participated in agile ceremonies and code reviews, maintaining coding standards and resolving software bugs."
            ]
        })
    if not work_exp:
        work_exp.append({
            'company': 'Academic projects & Freelancing',
            'role': 'Full Stack Developer',
            'start_date': '2025',
            'end_date': 'Present',
            'bullet_points': [
                "Designed and deployed multiple responsive web applications utilizing modern coding standards.",
                "Engineered clean database schemas with SQLite and designed robust REST API endpoints.",
                "Optimized database queries and front-end assets, leading to a 25% increase in site load speeds."
            ]
        })
        
    # Process projects
    projects = []
    for proj in profile.get('projects', []):
        projects.append({
            'title': proj.get('title', 'AI Portfolio App'),
            'role': proj.get('role', 'Lead Developer'),
            'tech_stack': proj.get('tech_stack', 'Python, Flask, SQLite, JavaScript'),
            'description': proj.get('description', 'A complete AI-powered portfolio application.'),
            'bullet_points': [
                f"Designed the application architecture using Python Flask, SQLite, and responsive CSS grids.",
                "Integrated Gemini generative AI features to dynamically formulate ATS-friendly text.",
                "Implemented secure authentication and user state saving with session handling."
            ],
            'link': proj.get('link', '')
        })
    if not projects:
        projects.append({
            'title': 'AI Resume & Portfolio Builder',
            'role': 'Developer',
            'tech_stack': 'Python Flask, SQLite, HTML5/CSS3, Gemini API',
            'description': 'A web platform for generating resumes and hosting live portfolios.',
            'bullet_points': [
                "Developed the core backend with Flask REST APIs and designed SQLite database models.",
                "Engineered dynamic forms with custom Vanilla CSS themes and responsive styling.",
                "Built live-preview systems allowing users to generate and edit templates interactively."
            ],
            'link': '#'
        })

    return {
        'summary': summary,
        'education': profile.get('education', []),
        'skills': skills,
        'work_experience': work_exp,
        'projects': projects,
        'certifications': profile.get('certifications', [])
    }

def generate_mock_cover_letter(profile, company, job_title, recipient):
    full_name = profile.get('full_name', 'Student')
    email = profile.get('email', 'student@example.com')
    phone = profile.get('phone_number', '+1-234-567-8900')
    skills_str = ", ".join(profile.get('skills', ['Python', 'SQL', 'JavaScript'])[:4])
    
    return f"""Dear {recipient},

I am writing to express my enthusiastic interest in the {job_title} position at {company}. As a passionate developer skilled in {skills_str}, I am confident that my academic training, technical background, and hands-on project experiences align perfectly with the requirements of this role.

During my studies and development projects, I have honed my skills in programming, database design, and software engineering principles. For instance, in my key projects, I designed and built scalable systems with Flask and SQLite, integrating generative AI tools to improve user experience. These opportunities taught me how to write robust code, optimize backend APIs, and collaborate in fast-paced software environments.

I am particularly drawn to {company} because of your commitment to technical innovation and developer-focused products. I am eager to bring my problem-solving capabilities, rapid learning skills, and strong work ethic to your team.

Thank you for your time and consideration. I look forward to the opportunity to discuss how my qualifications and projects can contribute to the success of {company}.

Sincerely,

{full_name}
Email: {email}
Phone: {phone}"""

def generate_mock_portfolio(profile, theme):
    full_name = profile.get('full_name', 'Student')
    skills = profile.get('skills', ['Python', 'SQL', 'Git', 'JavaScript'])
    
    headline = f"Hi, I'm {full_name} 👋"
    subheadline = f"Aspiring Software Engineer & Full-Stack Developer specializing in modern web solutions."
    
    about_me = (
        f"I am a driven software enthusiast with a passion for web development and artificial intelligence. "
        f"My background is in computer science and software design, and I love building projects that solve real-world problems. "
        f"Currently, I'm exploring full-stack engineering, databases, and integrating intelligent APIs like Google Gemini. "
        f"When I'm not coding, I'm usually learning new tools, reading technical blogs, or working on code side-projects."
    )
    
    projects = []
    for p in profile.get('projects', []):
        projects.append({
            'title': p.get('title', 'Project Name'),
            'description': p.get('description', 'An awesome application built to solve developer challenges.'),
            'tech_stack': p.get('tech_stack', 'Techs used'),
            'link': p.get('link', '#')
        })
    if not projects:
        projects.append({
            'title': 'AI Resume & Portfolio Builder',
            'description': 'Full-stack application utilizing Python Flask and SQLite, with Gemini APIs for resume copywriting.',
            'tech_stack': 'Python, Flask, SQLite, CSS3, Gemini API',
            'link': '#'
        })
        
    skills_summary = []
    for skill in skills:
        skills_summary.append({
            'name': skill,
            'level': 'Intermediate'
        })
        
    return {
        'headline': headline,
        'subheadline': subheadline,
        'about_me': about_me,
        'projects': projects,
        'skills': skills_summary,
        'contact_cta': f"Let's build something together! Get in touch using the contact section below."
    }
