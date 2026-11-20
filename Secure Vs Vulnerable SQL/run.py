# Backend Developer 1 (Flask Structure)

# Entry point of the Flask application
# This file starts the backend server

from app import create_app

app = create_app()

if __name__ == "__main__":
    # Run the Flask development server
    app.run(host="0.0.0.0", port=2000, debug=True)