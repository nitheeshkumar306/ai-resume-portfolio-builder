from flask import Blueprint, request, jsonify, session
from backend.database import db
from backend.models import User, Profile

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    
    if not username or not email or not password:
        return jsonify({'error': 'Username, email, and password are required.'}), 400
        
    # Check if username or email already exists
    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'Username is already taken.'}), 400
        
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email is already registered.'}), 400
        
    try:
        # Create user
        new_user = User(username=username, email=email)
        new_user.set_password(password)
        db.session.add(new_user)
        db.session.commit()
        
        # Initialize default profile for the user
        default_profile = Profile(
            user_id=new_user.id,
            full_name=username,
            email=email,
            phone_number='',
            career_objective='',
            education='[]',
            skills='[]',
            projects='[]',
            certifications='[]',
            work_experience='[]'
        )
        db.session.add(default_profile)
        db.session.commit()
        
        # Log in the user by setting session
        session['user_id'] = new_user.id
        session.permanent = True
        
        return jsonify({
            'message': 'Registration successful.',
            'user': new_user.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Registration failed: {str(e)}'}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    username_or_email = data.get('username') or data.get('email')
    password = data.get('password')
    
    if not username_or_email or not password:
        return jsonify({'error': 'Username/Email and password are required.'}), 400
        
    # Query user by username or email
    user = User.query.filter((User.username == username_or_email) | (User.email == username_or_email)).first()
    
    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid username or password.'}), 401
        
    # Log in the user
    session['user_id'] = user.id
    session.permanent = True
    
    return jsonify({
        'message': 'Login successful.',
        'user': user.to_dict()
    }), 200

@auth_bp.route('/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    return jsonify({'message': 'Logged out successfully.'}), 200

@auth_bp.route('/user', methods=['GET'])
def get_current_user():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'authenticated': False}), 401
        
    user = User.query.get(user_id)
    if not user:
        session.pop('user_id', None)
        return jsonify({'authenticated': False}), 401
        
    return jsonify({
        'authenticated': True,
        'user': user.to_dict()
    }), 200
