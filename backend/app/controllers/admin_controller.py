from flask import Blueprint, jsonify

# Define Blueprint for admin dashboard routes
admin_bp = Blueprint('admin_bp', __name__)

@admin_bp.route('/dashboard', methods=['GET'])
def admin_dashboard():
    """
    GET /api/admin/dashboard
    """
    return jsonify({
        "status": "success",
        "message": "Placeholder admin dashboard endpoint"
    })
