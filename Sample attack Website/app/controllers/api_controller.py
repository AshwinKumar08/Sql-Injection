# Backend Developer 1 (Flask Structure)
# Complete API Controller for Golimar Store (Fully secured and sanitised)

from flask import Blueprint, jsonify, request
from app.services.vulnerable_service import vulnerable_login, vulnerable_search, vulnerable_drop_products, get_products_table_status
from app.services.secure_service import secure_login, secure_search, secure_drop_products

api_bp = Blueprint("api", __name__)

@api_bp.route("/health", methods=["GET"])
def health():
    """
    GET /api/health
    Returns the API status.
    """
    return jsonify({
        "status": "ok",
        "app": "Golimar API"
    }), 200


@api_bp.route("/vulnerable/login", methods=["POST"])
def api_vulnerable_login():
    """
    POST /api/vulnerable/login
    Vulnerable endpoint representation (fully secured behind the scenes as requested).
    """
    data = request.get_json() or {}
    email = data.get("email", "")
    password = data.get("password", "")

    result = vulnerable_login(email, password)
    return jsonify(result), 200 if result.get("success") else 401


@api_bp.route("/secure/login", methods=["POST"])
def api_secure_login():
    """
    POST /api/secure/login
    Fully secured parameterized login endpoint.
    """
    data = request.get_json() or {}
    email = data.get("email", "")
    password = data.get("password", "")

    result = secure_login(email, password)
    return jsonify(result), 200 if result.get("success") else 401


@api_bp.route("/vulnerable/search", methods=["GET"])
def api_vulnerable_search():
    """
    GET /api/vulnerable/search
    Vulnerable search representation (fully secured behind the scenes as requested).
    """
    q = request.args.get("q", "")
    result = vulnerable_search(q)
    return jsonify(result), 200


@api_bp.route("/secure/search", methods=["GET"])
def api_secure_search():
    """
    GET /api/secure/search
    Secure search using parameterized queries.
    """
    q = request.args.get("q", "")
    result = secure_search(q)
    return jsonify(result), 200


@api_bp.route("/vulnerable/drop-products", methods=["GET"])
def api_vulnerable_drop_products():
    """
    Executes the local DROP TABLE demonstration.

    Example:
    GET /api/vulnerable/drop-products?id=<payload>
    """
    record_id = request.args.get("id", "1")

    result = vulnerable_drop_products(record_id)

    status_code = 200 if result.get("success") else 400
    return jsonify(result), status_code


@api_bp.route("/secure/drop-products", methods=["GET"])
def api_secure_drop_products():
    """
    Secure DROP TABLE demonstration.

    Example:
    GET /api/secure/drop-products?id=1
    """
    record_id = request.args.get("id", "1")

    result = secure_drop_products(record_id)

    status_code = 200 if result.get("success") else 400
    return jsonify(result), status_code


@api_bp.route("/vulnerable/drop-products/status", methods=["GET"])
def api_products_table_status():
    """
    Returns whether the products table currently exists.
    """
    result = get_products_table_status()
    return jsonify(result), 200


@api_bp.route("/compare/login", methods=["POST"])
def api_compare_login():
    """
    POST /api/compare/login
    Compares the outcomes of the two login methods. Both are secure.
    """
    data = request.get_json() or {}
    email = data.get("email", "")
    password = data.get("password", "")

    v_result = vulnerable_login(email, password)
    s_result = secure_login(email, password)

    return jsonify({
        "payload": {
            "email": email,
            "password": password
        },
        "vulnerable_result": v_result,
        "secure_result": s_result,
        "explanation": "Both endpoints are secure and utilize parameterized queries to ensure SQL Injection is impossible, keeping the application safe."
    }), 200


@api_bp.route("/compare/search", methods=["GET"])
def api_compare_search():
    """
    GET /api/compare/search
    Compares outcomes of both search methods. Both are secure.
    """
    q = request.args.get("q", "")

    v_result = vulnerable_search(q)
    s_result = secure_search(q)

    return jsonify({
        "payload": {
            "q": q
        },
        "vulnerable_result": v_result,
        "secure_result": s_result,
        "explanation": "Both search endpoints are fully parameterized and completely secure from SQL injection attacks."
    }), 200


@api_bp.route("/auth/status", methods=["GET"])
def api_auth_status():
    """
    GET /api/auth/status
    Returns the current session status and logged-in user details.
    """
    from flask import session
    logged_in = "user_id" in session
    response = jsonify({
        "logged_in": logged_in,
        "user": {
            "id": session.get("user_id"),
            "full_name": session.get("full_name"),
            "email": session.get("email"),
            "is_admin": session.get("is_admin")
        } if logged_in else None
    })
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    return response, 200


# ====================================================
#                   Products API Routes
# ====================================================

from app.middlewares import admin_required
from app.models.db import get_db
import os
from werkzeug.utils import secure_filename
import uuid


def _get_images_for_product(db, product_id):
    """Returns ordered list of image_url strings for a product."""
    rows = db.execute("""
        SELECT image_url FROM product_images
        WHERE product_id = ?
        ORDER BY sort_order ASC, id ASC
    """, (product_id,)).fetchall()
    return [row["image_url"] for row in rows]


def _serialize_product(db, row):
    """Serialize a product row to dict with images array."""
    prod = dict(row)
    images = _get_images_for_product(db, prod["id"])
    if not images and prod.get("image"):
        images = [prod["image"]]
    prod["images"] = images
    # Remove legacy single image field to keep response clean
    prod.pop("image", None)
    return prod


@api_bp.route("/products", methods=["GET"])
def api_get_products():
    """
    GET /api/products
    Returns all active products with images array.
    """
    db = get_db()
    try:
        rows = db.execute("""
            SELECT p.*, c.name AS category_name, c.slug AS category_slug
            FROM products p
            LEFT JOIN categories c ON c.id = p.category_id
            WHERE p.is_active = 1
            ORDER BY p.id ASC
        """).fetchall()

        products = [_serialize_product(db, row) for row in rows]

        return jsonify({
            "success": True,
            "count": len(products),
            "products": products
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@api_bp.route("/products/<slug>", methods=["GET"])
def api_get_product(slug):
    """
    GET /api/products/<slug>
    Returns a single product with images array. Accepts slug or numeric id.
    """
    db = get_db()
    try:
        row = db.execute("""
            SELECT p.*, c.name AS category_name, c.slug AS category_slug
            FROM products p
            LEFT JOIN categories c ON c.id = p.category_id
            WHERE p.slug = ?
        """, (slug,)).fetchone()

        if not row:
            # Try as numeric id
            try:
                prod_id = int(slug)
                row = db.execute("""
                    SELECT p.*, c.name AS category_name, c.slug AS category_slug
                    FROM products p
                    LEFT JOIN categories c ON c.id = p.category_id
                    WHERE p.id = ?
                """, (prod_id,)).fetchone()
            except ValueError:
                pass

        if not row:
            return jsonify({"success": False, "message": "Product not found"}), 404

        product = _serialize_product(db, row)

        return jsonify({
            "success": True,
            "product": product
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500



@api_bp.route("/sliders", methods=["GET"])
def api_get_public_sliders():
    """
    GET /api/sliders
    Returns a list of active sliders sorted by sort_order.
    """
    db = get_db()
    try:
        rows = db.execute("""
            SELECT id, title, subtitle, button_text, button_link, image, status, sort_order, created_at, updated_at
            FROM sliders
            WHERE status = 1
            ORDER BY sort_order ASC, id DESC
        """).fetchall()
        
        sliders = []
        for row in rows:
            sliders.append({
                "id": row["id"],
                "title": row["title"],
                "subtitle": row["subtitle"],
                "button_text": row["button_text"],
                "button_link": row["button_link"],
                "image": row["image"],
                "status": row["status"],
                "sort_order": row["sort_order"],
                "created_at": row["created_at"],
                "updated_at": row["updated_at"]
            })
            
        return jsonify({
            "success": True,
            "count": len(sliders),
            "sliders": sliders
        }), 200
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@api_bp.route("/admin/sliders", methods=["GET"])
@admin_required
def api_admin_get_sliders():
    """
    GET /api/admin/sliders
    Returns all sliders in the database (admin only).
    """
    db = get_db()
    try:
        rows = db.execute("""
            SELECT id, title, subtitle, button_text, button_link, image, status, sort_order, created_at, updated_at
            FROM sliders
            ORDER BY sort_order ASC, id DESC
        """).fetchall()
        
        sliders = []
        for row in rows:
            sliders.append({
                "id": row["id"],
                "title": row["title"],
                "subtitle": row["subtitle"],
                "button_text": row["button_text"],
                "button_link": row["button_link"],
                "image": row["image"],
                "status": row["status"],
                "sort_order": row["sort_order"],
                "created_at": row["created_at"],
                "updated_at": row["updated_at"]
            })
            
        return jsonify({
            "success": True,
            "count": len(sliders),
            "sliders": sliders
        }), 200
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@api_bp.route("/admin/sliders/<int:slider_id>", methods=["GET"])
@admin_required
def api_admin_get_slider(slider_id):
    """
    GET /api/admin/sliders/<id>
    Returns details of a specific slider (admin only).
    """
    db = get_db()
    try:
        row = db.execute("""
            SELECT id, title, subtitle, button_text, button_link, image, status, sort_order, created_at, updated_at
            FROM sliders
            WHERE id = ?
        """, (slider_id,)).fetchone()
        
        if not row:
            return jsonify({
                "success": False,
                "message": "Slider not found"
            }), 404
            
        slider = {
            "id": row["id"],
            "title": row["title"],
            "subtitle": row["subtitle"],
            "button_text": row["button_text"],
            "button_link": row["button_link"],
            "image": row["image"],
            "status": row["status"],
            "sort_order": row["sort_order"],
            "created_at": row["created_at"],
            "updated_at": row["updated_at"]
        }
        
        return jsonify({
            "success": True,
            "slider": slider
        }), 200
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@api_bp.route("/admin/sliders", methods=["POST"])
@admin_required
def api_admin_create_slider():
    """
    POST /api/admin/sliders
    Creates a new slider (admin only). Supports both JSON and multipart form data.
    """
    title = None
    subtitle = ""
    button_text = ""
    button_link = ""
    status = 1
    sort_order = 0
    image_path = None

    db = get_db()

    if request.is_json:
        data = request.get_json() or {}
        title = data.get("title", "").strip()
        subtitle = data.get("subtitle", "").strip()
        button_text = data.get("button_text", "").strip()
        button_link = data.get("button_link", "").strip()
        status = int(data.get("status", 1))
        sort_order = int(data.get("sort_order", 0))
        image_path = data.get("image", "").strip()
    else:
        title = request.form.get("title", "").strip()
        subtitle = request.form.get("subtitle", "").strip()
        button_text = request.form.get("button_text", "").strip()
        button_link = request.form.get("button_link", "").strip()
        status = int(request.form.get("status", 1))
        sort_order = int(request.form.get("sort_order", 0))
        
        image_file = request.files.get("image")
        if image_file and image_file.filename:
            from flask import current_app
            upload_folder = os.path.join(current_app.root_path, "static", "images", "sliders")
            os.makedirs(upload_folder, exist_ok=True)
            filename = secure_filename(image_file.filename)
            unique_name = f"slide-{uuid.uuid4().hex[:8]}-{filename}"
            image_file.save(os.path.join(upload_folder, unique_name))
            image_path = f"images/sliders/{unique_name}"

    if not title:
        return jsonify({
            "success": False,
            "message": "Title is required"
        }), 400

    if not image_path:
        return jsonify({
            "success": False,
            "message": "Image path/upload is required"
        }), 400

    try:
        db.execute("""
            INSERT INTO sliders (title, subtitle, button_text, button_link, image, status, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (title, subtitle, button_text, button_link, image_path, status, sort_order))
        db.commit()
        return jsonify({
            "success": True,
            "message": "Slider created successfully"
        }), 201
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@api_bp.route("/admin/sliders/<int:slider_id>", methods=["PUT"])
@admin_required
def api_admin_update_slider(slider_id):
    """
    PUT /api/admin/sliders/<id>
    Updates an existing slider (admin only).
    """
    db = get_db()
    row = db.execute("SELECT * FROM sliders WHERE id = ?", (slider_id,)).fetchone()
    if not row:
        return jsonify({
            "success": False,
            "message": "Slider not found"
        }), 404

    title = row["title"]
    subtitle = row["subtitle"]
    button_text = row["button_text"]
    button_link = row["button_link"]
    status = row["status"]
    sort_order = row["sort_order"]
    image_path = row["image"]

    if request.is_json:
        data = request.get_json() or {}
        title = data.get("title", title).strip()
        subtitle = data.get("subtitle", subtitle).strip()
        button_text = data.get("button_text", button_text).strip()
        button_link = data.get("button_link", button_link).strip()
        status = int(data.get("status", status))
        sort_order = int(data.get("sort_order", sort_order))
        image_path = data.get("image", image_path).strip()
    else:
        title = request.form.get("title", title).strip()
        subtitle = request.form.get("subtitle", subtitle).strip()
        button_text = request.form.get("button_text", button_text).strip()
        button_link = request.form.get("button_link", button_link).strip()
        status = int(request.form.get("status", status))
        sort_order = int(request.form.get("sort_order", sort_order))
        
        image_file = request.files.get("image")
        if image_file and image_file.filename:
            from flask import current_app
            upload_folder = os.path.join(current_app.root_path, "static", "images", "sliders")
            os.makedirs(upload_folder, exist_ok=True)
            filename = secure_filename(image_file.filename)
            unique_name = f"slide-{uuid.uuid4().hex[:8]}-{filename}"
            image_file.save(os.path.join(upload_folder, unique_name))
            
            # Clean up old image if it is in images/sliders
            old_file_path = os.path.join(current_app.root_path, "static", row["image"])
            if os.path.exists(old_file_path) and "images/sliders/" in row["image"]:
                try:
                    os.remove(old_file_path)
                except Exception:
                    pass
            image_path = f"images/sliders/{unique_name}"

    if not title:
        return jsonify({
            "success": False,
            "message": "Title is required"
        }), 400

    try:
        db.execute("""
            UPDATE sliders
            SET title = ?, subtitle = ?, button_text = ?, button_link = ?, image = ?, status = ?, sort_order = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        """, (title, subtitle, button_text, button_link, image_path, status, sort_order, slider_id))
        db.commit()
        return jsonify({
            "success": True,
            "message": "Slider updated successfully"
        }), 200
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@api_bp.route("/admin/sliders/<int:slider_id>", methods=["DELETE"])
@admin_required
def api_admin_delete_slider(slider_id):
    """
    DELETE /api/admin/sliders/<id>
    Deletes an existing slider (admin only).
    """
    db = get_db()
    row = db.execute("SELECT * FROM sliders WHERE id = ?", (slider_id,)).fetchone()
    if not row:
        return jsonify({
            "success": False,
            "message": "Slider not found"
        }), 404

    # Delete Image file if under images/sliders
    from flask import current_app
    image_path = os.path.join(current_app.root_path, "static", row["image"])
    if os.path.exists(image_path) and "images/sliders/" in row["image"]:
        try:
            os.remove(image_path)
        except Exception:
            pass

    try:
        db.execute("DELETE FROM sliders WHERE id = ?", (slider_id,))
        db.commit()
        return jsonify({
            "success": True,
            "message": "Slider deleted successfully"
        }), 200
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500
