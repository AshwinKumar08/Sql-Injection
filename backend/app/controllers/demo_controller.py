from flask import Blueprint, jsonify

# Define Blueprint for simulation vulnerable and secure endpoints
demo_bp = Blueprint('demo_bp', __name__)

@demo_bp.route('/vulnerable/login', methods=['POST'])
def vulnerable_login():
    """
    POST /api/vulnerable/login
    """
    return jsonify({
        "status": "success",
        "message": "Placeholder vulnerable login endpoint"
    })

@demo_bp.route('/vulnerable/search', methods=['POST'])
def vulnerable_search():
    """
    POST /api/vulnerable/search
    """
    return jsonify({
        "status": "success",
        "message": "Placeholder vulnerable search endpoint"
    })

@demo_bp.route('/vulnerable/create-user', methods=['POST'])
def vulnerable_create_user():
    """
    POST /api/vulnerable/create-user
    """
    return jsonify({
        "status": "success",
        "message": "Placeholder vulnerable create-user endpoint"
    })

@demo_bp.route('/secure/login', methods=['POST'])
def secure_login():
    """
    POST /api/secure/login
    """
    return jsonify({
        "status": "success",
        "message": "Placeholder secure login endpoint"
    })

@demo_bp.route('/secure/search', methods=['POST'])
def secure_search():
    """
    POST /api/secure/search
    """
    return jsonify({
        "status": "success",
        "message": "Placeholder secure search endpoint"
    })

@demo_bp.route('/secure/create-user', methods=['POST'])
def secure_create_user():
    """
    POST /api/secure/create-user
    """
    return jsonify({
        "status": "success",
        "message": "Placeholder secure create-user endpoint"
    })
