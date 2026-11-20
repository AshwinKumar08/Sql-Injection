# Backend Developer 1 (Flask Structure)

# Flask application factory
# This file creates the Flask app and registers all route files


from flask import Flask, session
from config import Config
from app.models.db import init_app as init_db
from app.controllers.public_controller import public_bp
from app.controllers.admin_controller import admin_bp
from app.controllers.auth_controller import auth_bp
from app.controllers.api_controller import api_bp


# from app.controllers.public_routes import public_routes
#
#

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    init_db(app)

    app.register_blueprint(public_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp, url_prefix="/admin")
    app.register_blueprint(api_bp, url_prefix="/api")

    # SPA Fallback Routing Interceptor
    @app.before_request
    def check_spa_routing():
        import os
        from flask import send_from_directory, current_app, request
        
        dist_dir = os.path.join(current_app.root_path, "..", "dist")
        index_path = os.path.join(dist_dir, "index.html")
        
        if os.path.exists(index_path):
            path = request.path.lstrip("/")
            
            # Allow API, static files, and SPA content fetch requests
            if (request.path.startswith("/api") or 
                request.path.startswith("/static") or 
                request.headers.get("X-SPA-Request") == "true"):
                return None
                
            # Serve existing build files from the dist directory (e.g. assets, manifest.json, favicon)
            if path and os.path.exists(os.path.join(dist_dir, path)) and os.path.isfile(os.path.join(dist_dir, path)):
                return send_from_directory(dist_dir, path)
                
            # For all other routes, serve the React app's index.html for frontend routing
            return send_from_directory(dist_dir, "index.html")
        
        return None

    # Close database connection automatically

    @app.context_processor
    def inject_user():
        return dict(
            current_user={
                "id": session.get("user_id"),
                "full_name": session.get("full_name"),
                "email": session.get("email"),
                "is_admin": session.get("is_admin")
            }
        )

    return app