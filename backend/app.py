import os
from flask import Flask, render_template, send_from_directory, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from backend.database import db
from backend.models import User, Profile, PortfolioData
from backend.auth import auth_bp
from backend.api import api_bp

# Load environment variables
load_dotenv()

# Configure folders relative to backend/
template_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'frontend', 'templates'))
static_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'frontend', 'static'))

app = Flask(__name__, template_folder=template_dir, static_folder=static_dir, static_url_path='/static')

# Enable CORS for development
CORS(app, supports_credentials=True)

# Configurations
app.config['SECRET_KEY'] = os.getenv('FLASK_SECRET_KEY', 'default-dev-secret-key-987654321')

# Adapt Database URL prefix for SQLAlchemy 1.4+ (Render uses postgres:// by default)
db_url = os.getenv('DATABASE_URL', 'sqlite:///database.db')
if db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql://", 1)

app.config['SQLALCHEMY_DATABASE_URI'] = db_url
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize DB
db.init_app(app)

# Register Blueprints
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(api_bp, url_prefix='/api')

# Create tables
with app.app_context():
    try:
        db.create_all()
        print("Database tables created successfully.")
    except Exception as e:
        print(f"Error creating database tables: {str(e)}")

# --- Template Routes ---

@app.route('/')
def index():
    """Serves the main single page dashboard."""
    return render_template('index.html')

@app.route('/portfolio/<slug>')
def view_public_portfolio(slug):
    """Serves a live, publicly accessible portfolio site for a user by slug."""
    portfolio = PortfolioData.query.filter_by(slug=slug).first()
    if not portfolio:
        return render_template('index.html') # Redirect or let frontend handle. Let's make a beautiful 404 block or render a standard message.
        
    user = User.query.get(portfolio.user_id)
    profile = Profile.query.filter_by(user_id=portfolio.user_id).first()
    
    # Format data for template rendering
    skills = portfolio.get_skills()
    projects = portfolio.get_projects()
    contact = portfolio.get_contact()
    
    return render_template(
        'portfolio.html',
        portfolio=portfolio,
        user=user,
        profile=profile,
        skills=skills,
        projects=projects,
        contact=contact
    )

@app.errorhandler(404)
def page_not_found(e):
    return render_template('index.html'), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)
