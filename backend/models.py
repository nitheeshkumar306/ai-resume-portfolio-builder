from datetime import datetime, timezone
import json
from werkzeug.security import generate_password_hash, check_password_hash
from backend.database import db

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    
    # Relationships
    profile = db.relationship('Profile', backref='user', uselist=False, cascade="all, delete-orphan")
    resumes = db.relationship('ResumeHistory', backref='user', cascade="all, delete-orphan")
    cover_letters = db.relationship('CoverLetterHistory', backref='user', cascade="all, delete-orphan")
    portfolios = db.relationship('PortfolioData', backref='user', cascade="all, delete-orphan")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'created_at': self.created_at.isoformat()
        }

class Profile(db.Model):
    __tablename__ = 'profiles'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, unique=True)
    full_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    phone_number = db.Column(db.String(20), nullable=True)
    career_objective = db.Column(db.Text, nullable=True)
    
    # Store complex lists as JSON strings
    education = db.Column(db.Text, default='[]')      # JSON: [{'school':..., 'degree':..., 'field':..., 'start_year':..., 'end_year':..., 'grade':...}]
    skills = db.Column(db.Text, default='[]')         # JSON: ['Python', 'Flask', ...]
    projects = db.Column(db.Text, default='[]')       # JSON: [{'title':..., 'description':..., 'tech_stack':..., 'link':..., 'role':...}]
    certifications = db.Column(db.Text, default='[]') # JSON: [{'name':..., 'issuer':..., 'date':..., 'link':...}]
    work_experience = db.Column(db.Text, default='[]') # JSON: [{'company':..., 'role':..., 'start_date':..., 'end_date':..., 'description':...}]

    def get_education(self):
        return json.loads(self.education or '[]')

    def set_education(self, data):
        self.education = json.dumps(data)

    def get_skills(self):
        return json.loads(self.skills or '[]')

    def set_skills(self, data):
        self.skills = json.dumps(data)

    def get_projects(self):
        return json.loads(self.projects or '[]')

    def set_projects(self, data):
        self.projects = json.dumps(data)

    def get_certifications(self):
        return json.loads(self.certifications or '[]')

    def set_certifications(self, data):
        self.certifications = json.dumps(data)

    def get_work_experience(self):
        return json.loads(self.work_experience or '[]')

    def set_work_experience(self, data):
        self.work_experience = json.dumps(data)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'full_name': self.full_name,
            'email': self.email,
            'phone_number': self.phone_number,
            'career_objective': self.career_objective,
            'education': self.get_education(),
            'skills': self.get_skills(),
            'projects': self.get_projects(),
            'certifications': self.get_certifications(),
            'work_experience': self.get_work_experience()
        }

class ResumeHistory(db.Model):
    __tablename__ = 'resume_history'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    template_style = db.Column(db.String(50), nullable=False) # e.g. 'minimalist', 'modern', 'creative'
    generated_content = db.Column(db.Text, nullable=False)     # JSON: Tailored ATS summary, descriptions, etc.
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def get_content(self):
        return json.loads(self.generated_content or '{}')

    def set_content(self, data):
        self.generated_content = json.dumps(data)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'template_style': self.template_style,
            'generated_content': self.get_content(),
            'created_at': self.created_at.isoformat()
        }

class CoverLetterHistory(db.Model):
    __tablename__ = 'cover_letter_history'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    recipient_name = db.Column(db.String(100), nullable=True)
    company_name = db.Column(db.String(100), nullable=False)
    job_title = db.Column(db.String(100), nullable=False)
    body_text = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'recipient_name': self.recipient_name,
            'company_name': self.company_name,
            'job_title': self.job_title,
            'body_text': self.body_text,
            'created_at': self.created_at.isoformat()
        }

class PortfolioData(db.Model):
    __tablename__ = 'portfolio_data'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    theme = db.Column(db.String(50), nullable=False) # e.g. 'dark_cyber', 'glassmorphic_light', 'corporate'
    slug = db.Column(db.String(100), unique=True, nullable=False) # for custom url: /portfolio/<slug>
    about_text = db.Column(db.Text, nullable=False)
    projects_content = db.Column(db.Text, default='[]') # JSON text
    skills_content = db.Column(db.Text, default='[]')   # JSON text
    contact_info = db.Column(db.Text, default='{}')     # JSON text
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def get_projects(self):
        return json.loads(self.projects_content or '[]')

    def set_projects(self, data):
        self.projects_content = json.dumps(data)

    def get_skills(self):
        return json.loads(self.skills_content or '[]')

    def set_skills(self, data):
        self.skills_content = json.dumps(data)

    def get_contact(self):
        return json.loads(self.contact_info or '{}')

    def set_contact(self, data):
        self.contact_info = json.dumps(data)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'theme': self.theme,
            'slug': self.slug,
            'about_text': self.about_text,
            'projects': self.get_projects(),
            'skills': self.get_skills(),
            'contact': self.get_contact(),
            'created_at': self.created_at.isoformat()
        }
