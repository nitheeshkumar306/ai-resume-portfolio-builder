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
    global is_api_configured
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
    if not check_ai_status():
        raise ValueError("Gemini API Key is missing. Please set your GEMINI_API_KEY in the .env file.")
        
    try:
        model = genai.GenerativeModel(
            model_name="gemini-1.5-flash-001",
            generation_config={"response_mime_type": "application/json"},
            system_instruction=system_instruction
        )
        response = model.generate_content(prompt)
        return json.loads(response.text)
    except Exception as e:
        logger.error(f"Gemini API invocation error: {str(e)}")
        raise e

def call_gemini_text(prompt, system_instruction=""):
    if not check_ai_status():
        raise ValueError("Gemini API Key is missing. Please set your GEMINI_API_KEY in the .env file.")
        
    try:
        model = genai.GenerativeModel(
            model_name="gemini-1.5-flash-001",
            system_instruction=system_instruction
        )
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        logger.error(f"Gemini API invocation error: {str(e)}")
        raise e

def generate_resume_content(profile_data):
    if not check_ai_status():
        return generate_mock_resume(profile_data)
        
    system_instruction = (
        "You are an expert ATS optimization consultant and professional resume writer. "
        "Rewrite the user's raw profile data into a highly professional, ATS-compliant resume."
    )
    
    prompt = f"Profile data:\n{json.dumps(profile_data)}"
    
    try:
        return call_gemini_json(prompt, system_instruction)
    except Exception as e:
        logger.error(f"Failed to generate AI resume, falling back to mock: {str(e)}")
        return generate_mock_resume(profile_data)

def generate_cover_letter(profile_data, company_name, job_title, recipient_name=None, job_description=None):
    if not check_ai_status():
        return generate_mock_cover_letter(profile_data, company_name, job_title, recipient_name)
        
    recipient = recipient_name or "Hiring Manager"
    job_desc_clause = f"\nJob Description:\n{job_description}" if job_description else ""
    
    system_instruction = (
        "You are an expert career advisor. Write a persuasive, professional cover letter."
    )
    
    prompt = (
        f"User Profile:\n{json.dumps(profile_data)}\n\n"
        f"Company: {company_name}\n"
        f"Position: {job_title}\n"
        f"Recipient: {recipient}"
        f"{job_desc_clause}"
    )
    
    try:
        return call_gemini_text(prompt, system_instruction)
    except Exception as e:
        logger.error(f"Failed to generate AI cover letter: {str(e)}")
        return generate_mock_cover_letter(profile_data, company_name, job_title, recipient)

def generate_portfolio_content(profile_data, theme="modern"):
    if not check_ai_status():
        return generate_mock_portfolio(profile_data, theme)
        
    system_instruction = (
        "You are a creative portfolio writer. Generate engaging portfolio content."
    )
    
    prompt = f"Profile data:\n{json.dumps(profile_data)}\nTheme: {theme}"
    
    try:
        return call_gemini_json(prompt, system_instruction)
    except Exception as e:
        logger.error(f"Failed to generate AI portfolio, falling back: {str(e)}")
        return generate_mock_portfolio(profile_data, theme)

# ---------------- MOCK FALLBACK FUNCTIONS ----------------

def generate_mock_resume(profile):
    return {
        "summary": "Mock summary",
        "education": profile.get("education", []),
        "skills": profile.get("skills", []),
        "work_experience": [],
        "projects": [],
        "certifications": profile.get("certifications", [])
    }

def generate_mock_cover_letter(profile, company, job_title, recipient):
    return f"Mock cover letter for {company} - {job_title}"

def generate_mock_portfolio(profile, theme):
    return {
        "headline": "Mock headline",
        "subheadline": "Mock subheadline",
        "about_me": "Mock about me",
        "projects": [],
        "skills": [],
        "contact_cta": "Mock CTA"
    }
