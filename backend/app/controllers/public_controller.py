from flask import Blueprint, jsonify

# Define Blueprint for public guest routes
public_bp = Blueprint('public_bp', __name__)

@public_bp.route('/info', methods=['GET'])
def public_info():
    """
    GET /api/public/info
    """
    return jsonify({
        "status": "success",
        "message": "Placeholder public info endpoint"
    })
