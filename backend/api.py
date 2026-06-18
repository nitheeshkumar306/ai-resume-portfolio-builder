import re
import json
from flask import Blueprint, request, jsonify, session
from backend.database import db
from backend.models import User, Profile, ResumeHistory, CoverLetterHistory, PortfolioData
from backend.gemini_service import generate_resume_content, generate_cover_letter, generate_portfolio_content, check_ai_status

api_bp = Blueprint('api', __name__)

# Helper to check login status
def get_current_user_id():
    return session.get('user_id')

def login_required(f):
    from functools import wraps
    @wraps(f)
    def decorated_function(*args, **kwargs):
        user_id = get_current_user_id()
        if not user_id:
            return jsonify({'error': 'Unauthorized. Please register or log in.'}), 401
        return f(user_id, *args, **kwargs)
    return decorated_function

# --- API Status ---
@api_bp.route('/status', methods=['GET'])
def get_api_status():
    """Returns whether the Google Gemini API key is configured correctly."""
    return jsonify({
        'gemini_configured': check_ai_status()
    })

# --- Profile Endpoints ---
@api_bp.route('/profile', methods=['GET'])
@login_required
def get_profile(user_id):
    profile = Profile.query.filter_by(user_id=user_id).first()
    if not profile:
        # Create default empty profile if none exists
        user = User.query.get(user_id)
        profile = Profile(
            user_id=user_id,
            full_name=user.username,
            email=user.email,
            phone_number='',
            career_objective='',
            education='[]',
            skills='[]',
            projects='[]',
            certifications='[]',
            work_experience='[]'
        )
        db.session.add(profile)
        db.session.commit()
    
    return jsonify(profile.to_dict()), 200

@api_bp.route('/profile', methods=['POST', 'PUT'])
@login_required
def update_profile(user_id):
    data = request.get_json() or {}
    profile = Profile.query.filter_by(user_id=user_id).first()
    if not profile:
        profile = Profile(user_id=user_id)
        db.session.add(profile)
        
    try:
        profile.full_name = data.get('full_name', profile.full_name or '')
        profile.email = data.get('email', profile.email or '')
        profile.phone_number = data.get('phone_number', profile.phone_number or '')
        profile.career_objective = data.get('career_objective', profile.career_objective or '')
        
        # Save structured JSON details
        if 'education' in data:
            profile.set_education(data['education'])
        if 'skills' in data:
            profile.set_skills(data['skills'])
        if 'projects' in data:
            profile.set_projects(data['projects'])
        if 'certifications' in data:
            profile.set_certifications(data['certifications'])
        if 'work_experience' in data:
            profile.set_work_experience(data['work_experience'])
            
        db.session.commit()
        return jsonify({
            'message': 'Profile updated successfully.',
            'profile': profile.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to update profile: {str(e)}'}), 400


# --- Resume Endpoints ---
@api_bp.route('/resume/generate', methods=['POST'])
@login_required
def generate_resume(user_id):
    profile = Profile.query.filter_by(user_id=user_id).first()
    if not profile:
        return jsonify({'error': 'Profile data is required to generate a resume. Please fill out your profile.'}), 400
        
    data = request.get_json() or {}
    template_style = data.get('template_style', 'modern')
    
    # We can fetch updated profile from request if user is previewing unsaved changes
    profile_data = profile.to_dict()
    if data.get('profile_preview'):
        profile_data = data['profile_preview']
        
    try:
        # Generate resume using Gemini
        ai_content = generate_resume_content(profile_data)
        
        # Save to resume history
        resume_entry = ResumeHistory(user_id=user_id, template_style=template_style)
        resume_entry.set_content(ai_content)
        
        db.session.add(resume_entry)
        db.session.commit()
        
        return jsonify({
            'message': 'Resume generated successfully with AI.',
            'resume': resume_entry.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'AI generation failed: {str(e)}'}), 500

@api_bp.route('/resume/history', methods=['GET'])
@login_required
def get_resume_history(user_id):
    resumes = ResumeHistory.query.filter_by(user_id=user_id).order_by(ResumeHistory.created_at.desc()).all()
    return jsonify([r.to_dict() for r in resumes]), 200

@api_bp.route('/resume/history/<int:resume_id>', methods=['GET'])
@login_required
def get_resume(user_id, resume_id):
    resume = ResumeHistory.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({'error': 'Resume not found.'}), 404
    return jsonify(resume.to_dict()), 200

@api_bp.route('/resume/history/<int:resume_id>', methods=['DELETE'])
@login_required
def delete_resume(user_id, resume_id):
    resume = ResumeHistory.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({'error': 'Resume not found.'}), 404
    try:
        db.session.delete(resume)
        db.session.commit()
        return jsonify({'message': 'Resume deleted successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# --- Cover Letter Endpoints ---
@api_bp.route('/cover-letter/generate', methods=['POST'])
@login_required
def generate_cl(user_id):
    profile = Profile.query.filter_by(user_id=user_id).first()
    if not profile:
        return jsonify({'error': 'Profile data is required.'}), 400
        
    data = request.get_json() or {}
    company_name = data.get('company_name')
    job_title = data.get('job_title')
    recipient_name = data.get('recipient_name')
    job_description = data.get('job_description')
    
    if not company_name or not job_title:
        return jsonify({'error': 'Company Name and Job Title are required.'}), 400
        
    profile_data = profile.to_dict()
    if data.get('profile_preview'):
        profile_data = data['profile_preview']
        
    try:
        body_text = generate_cover_letter(
            profile_data=profile_data,
            company_name=company_name,
            job_title=job_title,
            recipient_name=recipient_name,
            job_description=job_description
        )
        
        cl_entry = CoverLetterHistory(
            user_id=user_id,
            recipient_name=recipient_name or 'Hiring Manager',
            company_name=company_name,
            job_title=job_title,
            body_text=body_text
        )
        db.session.add(cl_entry)
        db.session.commit()
        
        return jsonify({
            'message': 'Cover letter generated successfully.',
            'cover_letter': cl_entry.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'AI generation failed: {str(e)}'}), 500

@api_bp.route('/cover-letter/history', methods=['GET'])
@login_required
def get_cl_history(user_id):
    letters = CoverLetterHistory.query.filter_by(user_id=user_id).order_by(CoverLetterHistory.created_at.desc()).all()
    return jsonify([l.to_dict() for l in letters]), 200

@api_bp.route('/cover-letter/history/<int:letter_id>', methods=['GET'])
@login_required
def get_cl(user_id, letter_id):
    letter = CoverLetterHistory.query.filter_by(id=letter_id, user_id=user_id).first()
    if not letter:
        return jsonify({'error': 'Cover letter not found.'}), 404
    return jsonify(letter.to_dict()), 200

@api_bp.route('/cover-letter/history/<int:letter_id>', methods=['DELETE'])
@login_required
def delete_cl(user_id, letter_id):
    letter = CoverLetterHistory.query.filter_by(id=letter_id, user_id=user_id).first()
    if not letter:
        return jsonify({'error': 'Cover letter not found.'}), 404
    try:
        db.session.delete(letter)
        db.session.commit()
        return jsonify({'message': 'Cover letter deleted successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# --- Portfolio Endpoints ---
@api_bp.route('/portfolio/generate', methods=['POST'])
@login_required
def generate_portfolio(user_id):
    profile = Profile.query.filter_by(user_id=user_id).first()
    if not profile:
        return jsonify({'error': 'Profile data is required.'}), 400
        
    data = request.get_json() or {}
    theme = data.get('theme', 'dark_cyber')
    
    profile_data = profile.to_dict()
    if data.get('profile_preview'):
        profile_data = data['profile_preview']
        
    try:
        # Generate structured portfolio web copy
        ai_content = generate_portfolio_content(profile_data, theme=theme)
        
        # Generate standard slug
        user = User.query.get(user_id)
        base_slug = re.sub(r'[^a-zA-Z0-9-]', '-', user.username.lower()).strip('-')
        slug = base_slug
        
        # Ensure slug is unique in DB
        counter = 1
        while PortfolioData.query.filter_by(slug=slug).filter(PortfolioData.user_id != user_id).first():
            slug = f"{base_slug}-{counter}"
            counter += 1
            
        # Create or update user's portfolio data
        portfolio = PortfolioData.query.filter_by(user_id=user_id).first()
        if not portfolio:
            portfolio = PortfolioData(user_id=user_id, slug=slug)
            db.session.add(portfolio)
            
        portfolio.theme = theme
        portfolio.about_text = ai_content.get('about_me', 'Full Stack Developer.')
        portfolio.set_projects(ai_content.get('projects', []))
        portfolio.set_skills(ai_content.get('skills', []))
        
        # Contact details
        contact_info = {
            'email': profile_data.get('email', ''),
            'phone': profile_data.get('phone_number', ''),
            'full_name': profile_data.get('full_name', ''),
            'cta': ai_content.get('contact_cta', '')
        }
        portfolio.set_contact(contact_info)
        
        db.session.commit()
        return jsonify({
            'message': 'Portfolio generated successfully.',
            'portfolio': portfolio.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'AI generation failed: {str(e)}'}), 500

@api_bp.route('/portfolio/my', methods=['GET'])
@login_required
def get_my_portfolio(user_id):
    portfolio = PortfolioData.query.filter_by(user_id=user_id).first()
    if not portfolio:
        return jsonify({'error': 'No generated portfolio found.'}), 404
    return jsonify(portfolio.to_dict()), 200

@api_bp.route('/portfolio/my', methods=['DELETE'])
@login_required
def delete_portfolio(user_id):
    portfolio = PortfolioData.query.filter_by(user_id=user_id).first()
    if not portfolio:
        return jsonify({'error': 'No portfolio found.'}), 404
    try:
        db.session.delete(portfolio)
        db.session.commit()
        return jsonify({'message': 'Portfolio deleted successfully.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
