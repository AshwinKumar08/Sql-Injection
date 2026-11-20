from flask import Blueprint, render_template, request, redirect, url_for, session, flash
from werkzeug.security import generate_password_hash, check_password_hash
from app.models.db import get_db

auth_bp = Blueprint("auth", __name__)


# Signup Route
@auth_bp.route("/signup", methods=["GET", "POST"])
def signup():

    # Signup POST Request
    if request.method == "POST":
        full_name = request.form.get("full_name")
        email = request.form.get("email")
        password = request.form.get("password")
        confirm_password = request.form.get("confirm_password")

        # Validation
        if not full_name or not email or not password:
            flash("Please fill all required fields.")
            return redirect(url_for("auth.signup"))

        # Password Confirmation Validation
        if password != confirm_password:
            flash("Passwords do not match.")
            return redirect(url_for("auth.signup"))

        # Database
        db = get_db()

        # Check if email already exists (Query)
        existing_user = db.execute(
            "SELECT id FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        # Check if email already exists
        if existing_user:
            flash("Email already exists.")
            return redirect(url_for("auth.signup"))

        # Hashing Password
        hashed_password = generate_password_hash(password)

        # Insert User into Database
        db.execute(
            """
            INSERT INTO users (full_name, email, password, is_admin)
            VALUES (?, ?, ?, ?)
            """,
            (full_name, email, hashed_password, 0)
        )

        # Save Changes
        db.commit()

        # Get User
        user = db.execute(
            "SELECT * FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        # Start Session
        session.clear()
        session["user_id"] = user["id"]
        session["full_name"] = user["full_name"]
        session["email"] = user["email"]
        session["is_admin"] = user["is_admin"]

        return redirect(url_for("public.user_dashboard"))

    return render_template("auth/signup.html")


# Login Route
@auth_bp.route("/login", methods=["GET", "POST"])
def login():

    if request.method == "POST":
        email = request.form.get("email", "")
        password = request.form.get("password", "")

        db = get_db()

        # Vulnerable
        query = f"SELECT * FROM users WHERE email = '{email}' AND password = '{password}'"
        
        # Secure
        # query = "SELECT * FROM users WHERE email = ? AND password = ?"

        print("[VULNERABLE SQL QUERY]", query)

        try:
            # Vulnerable
            user = db.execute(query).fetchone()

            # Secure
            # user = db.execute(query, (email, password)).fetchone()

        except Exception as error:
            print("[SQL ERROR]", error)
            flash("Database query failed.")
            return redirect(url_for("auth.login"))

        if user is None:
            flash("Invalid email or password.")
            return redirect(url_for("auth.login"))

        session.clear()
        session["user_id"] = user["id"]
        session["full_name"] = user["full_name"]
        session["email"] = user["email"]
        session["is_admin"] = user["is_admin"]

        flash("Login successful.", "success")

        next_url = request.args.get("next")
        if next_url:
            return redirect(next_url)

        if user["is_admin"] == 1:
            return redirect(url_for("admin.admin_home"))

        return redirect(url_for("public.user_dashboard"))

    next_url = request.args.get("next")
    if next_url == "/checkout":
        flash("Please log in to continue with your checkout.")

    return render_template("auth/login.html")


# Logout Route
@auth_bp.route("/logout")
def logout():

    # Clear Session
    session.clear()

    flash("Logout successful.", "success")

    return redirect(url_for("auth.login"))