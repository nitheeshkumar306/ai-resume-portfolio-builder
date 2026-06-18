#!/usr/bin/env python
import os
import subprocess
import sys

def main():
    print("==========================================================")
    print("         AI Resume & Portfolio Builder Starter            ")
    print("==========================================================")

    # 1. Check Python version
    if sys.version_info < (3, 8):
        print("[ERROR] Python 3.8 or higher is required.")
        sys.exit(1)

    # 2. Check/Write .env file
    if not os.path.exists(".env"):
        print("[INFO] Creating .env file from template...")
        with open(".env", "w") as f:
            f.write("# Flask Configuration\n")
            f.write("FLASK_SECRET_KEY=dev_secret_key_change_in_production_12345\n\n")
            f.write("# Google Gemini API Configuration\n")
            f.write("GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE\n")
        print("[INFO] .env file created. Open and add your Google Gemini API Key if you want to use the live AI features.")

    # 3. Create instance folder if missing
    if not os.path.exists("instance"):
        os.makedirs("instance")
        print("[INFO] Created 'instance' folder for SQLite database.")

    # 4. Attempt to import dependencies
    try:
        import flask
        import flask_sqlalchemy
        import dotenv
        import google.generativeai
        print("[SUCCESS] All required dependencies are already installed.")
    except ImportError:
        print("[INFO] Some dependencies are missing. Installing requirements...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
            print("[SUCCESS] Dependencies installed successfully.")
        except Exception as e:
            print(f"[ERROR] Failed to install dependencies: {str(e)}")
            print("[INFO] Please run: pip install -r requirements.txt manually.")
            sys.exit(1)

    # 5. Run the application
    print("\n[STARTING] Booting local development server...")
    print("[INFO] Open http://127.0.0.1:5000 in your browser to access the app.")
    print("==========================================================\n")
    
    try:
        # Import and run backend app
        from backend.app import app
        app.run(debug=True, port=5000)
    except KeyboardInterrupt:
        print("\n[SHUTDOWN] Server stopped by user.")
    except Exception as e:
        print(f"\n[CRITICAL] Server failed to start: {str(e)}")

if __name__ == "__main__":
    main()
