from functools import wraps
from flask import session, redirect, url_for, request, jsonify, flash

def login_required(view):
    @wraps(view)
    def wrapped_view(*args, **kwargs):
        if "user_id" not in session:
            if request.path.startswith("/api"):
                return jsonify({"success": False, "message": "Unauthorized"}), 401
            
            return redirect(url_for("auth.login", next=request.path))

        return view(*args, **kwargs)

    return wrapped_view


def admin_required(view):
    @wraps(view)
    def wrapped_view(*args, **kwargs):
        if "user_id" not in session:
            if request.path.startswith("/api"):
                return jsonify({"success": False, "message": "Unauthorized"}), 401
            return redirect(url_for("auth.login"))

        if session.get("is_admin") != 1:
            if request.path.startswith("/api"):
                return jsonify({"success": False, "message": "Forbidden"}), 403
            return redirect(url_for("public.user_dashboard"))

        return view(*args, **kwargs)

    return wrapped_view