# Backend Developer 1 (Flask Structure)

import os 
import shutil
from flask import Blueprint, render_template, request, redirect, url_for, flash, session, current_app, abort
from werkzeug.security import generate_password_hash
from werkzeug.utils import secure_filename
from app.models.db import get_db

from app.middlewares import admin_required

admin_bp = Blueprint("admin", __name__)


# ====================================================
#                   Admin Routes
# ====================================================

# Admin Dashboard
@admin_bp.route("/")
@admin_bp.route("")
@admin_required
def admin_home():

    db = get_db()

    stats = db.execute("""
        SELECT
            (SELECT COUNT(*) FROM users) AS total_users,
            (SELECT COUNT(*) FROM orders) AS total_orders,
            (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status = 'paid') AS total_revenue,
            (SELECT COUNT(*) FROM products) AS total_products,
            (SELECT COUNT(*) FROM products WHERE stock > 0 AND stock <= 10) AS low_stock_products,
            (SELECT COUNT(*) FROM orders WHERE status = 'pending') AS pending_orders,
            (SELECT COUNT(*) FROM tickets WHERE status = 'open') AS open_tickets,
            0 AS refund_requests
    """).fetchone()

    recent_orders = db.execute("""
        SELECT
            orders.id,
            orders.status,
            orders.total_amount,
            orders.created_at,
            users.full_name AS customer_name
        FROM orders
        LEFT JOIN users ON users.id = orders.user_id
        ORDER BY orders.id DESC
        LIMIT 4
    """).fetchall()

    top_products = db.execute("""
        SELECT
            products.id,
            products.name,
            products.price,
            COALESCE(SUM(order_items.quantity), 0) AS sales_count
        FROM products
        LEFT JOIN order_items ON order_items.product_id = products.id
        GROUP BY products.id
        ORDER BY sales_count DESC
        LIMIT 3
    """).fetchall()

    return render_template(
        "admin/dashboard.html",
        active_page="admin_dashboard",
        stats=stats,
        recent_orders=recent_orders,
        top_products=top_products
    )

# ----------------------------------------------------
#   Store Modes
# ----------------------------------------------------


# Before Request
@admin_bp.before_app_request
def handle_store_modes():

    ignored_paths = [
        "/admin",
        "/login",
        "/signup",
        "/logout",
        "/static"
    ]

    for path in ignored_paths:
        if request.path.startswith(path):
            return None

    try:
        db = get_db()

        rows = db.execute("""
            SELECT setting_key, setting_value
            FROM settings
        """).fetchall()

    except Exception:
        return None

    settings = {
        row["setting_key"]: row["setting_value"]
        for row in rows
    }

    if settings.get("maintenance_mode") == "1":
        return render_template(
            "public/maintenance.html",
            hide_header=True,
            hide_navbar=True,
            hide_footer=True
    )

    if settings.get("coming_soon_mode") == "1":
        return render_template(
            "public/coming-soon.html",
            hide_header=True,
            hide_navbar=True,
            hide_footer=True
        )

    return None


# ====================================================
#                   Users Routes
# ====================================================


# Users List
@admin_bp.route("/users")
@admin_required
def users():

    db = get_db()

    search = request.args.get("search", "").strip()

    role = request.args.get("role", "").strip()

    query = """
        SELECT
            id,
            full_name,
            email,
            is_admin,
            created_at
        FROM users
        WHERE 1=1
    """

    params = []


    # ----------------------------------------------------
    # Search
    # ----------------------------------------------------

    if search:

        query += """
            AND (
                full_name LIKE ?
                OR email LIKE ?
            )
        """

        params.extend([
            f"%{search}%",
            f"%{search}%"
        ])


    # ----------------------------------------------------
    # Role Filter
    # ----------------------------------------------------

    if role == "admin":

        query += " AND is_admin = 1"

    elif role == "customer":

        query += " AND is_admin = 0"


    query += " ORDER BY id ASC"


    users = db.execute(query, params).fetchall()


    return render_template(
        "admin/users/index.html",
        active_page="admin_users",
        users=users,
        search=search,
        role=role
    )

# Create User
@admin_bp.route("/users/create", methods=["GET", "POST"])
@admin_required
def create_user():

    if request.method == "POST":

        first_name = request.form.get("first_name")
        last_name = request.form.get("last_name")
        email = request.form.get("email")
        password = request.form.get("password")
        confirm_password = request.form.get("confirm_password")
        is_admin = request.form.get("is_admin")

        full_name = f"{first_name} {last_name}".strip()

        if password != confirm_password:
            flash("Passwords do not match.")
            return redirect(url_for("admin.create_user"))

        db = get_db()

        existing_user = db.execute(
            "SELECT id FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        if existing_user:
            flash("Email already exists.")
            return redirect(url_for("admin.create_user"))

        db.execute(
            """
            INSERT INTO users (full_name, email, password, is_admin)
            VALUES (?, ?, ?, ?)
            """,
            (
                full_name,
                email,
                generate_password_hash(password),
                int(is_admin)
            )
        )

        db.commit()

        flash("User created successfully.")
        return redirect(url_for("admin.users"))

    return render_template(
        "admin/users/create.html",
        active_page="admin_users"
    )


# Edit User
@admin_bp.route("/users/<int:user_id>/edit")
@admin_required
def edit_user(user_id):

    db = get_db()

    user = db.execute(
        "SELECT * FROM users WHERE id = ?",
        (user_id,)
    ).fetchone()

    if user is None:
        return redirect(url_for("admin.users"))

    return render_template(
        "admin/users/edit.html",
        active_page="admin_users",
        user=user
    )


# Update User
@admin_bp.route("/users/<int:user_id>/update", methods=["POST"])
@admin_required
def update_user(user_id):

    db = get_db()

    full_name = request.form.get("full_name")
    email = request.form.get("email")
    is_admin = request.form.get("is_admin")
    password = request.form.get("password")

    if password:
        hashed_password = generate_password_hash(password)

        db.execute(
            """
            UPDATE users
            SET full_name = ?, email = ?, is_admin = ?, password = ?
            WHERE id = ?
            """,
            (full_name, email, is_admin, hashed_password, user_id)
        )
    else:
        db.execute(
            """
            UPDATE users
            SET full_name = ?, email = ?, is_admin = ?
            WHERE id = ?
            """,
            (full_name, email, is_admin, user_id)
        )

    db.commit()

    flash("User updated successfully.")
    return redirect(url_for("admin.users"))


# Delete User
@admin_bp.route("/users/<int:user_id>/delete", methods=["POST"])
@admin_required
def delete_user(user_id):

    if session.get("user_id") == user_id:
        flash("You cannot delete your own account.")
        return redirect(url_for("admin.users"))

    db = get_db()

    db.execute(
        "DELETE FROM users WHERE id = ?",
        (user_id,)
    )

    db.commit()

    flash("User deleted successfully.")
    return redirect(url_for("admin.users"))


# ====================================================
#                   Products Routes
# ====================================================


# Product List
@admin_bp.route("/products")
@admin_required
def products():

    db = get_db()

    products = db.execute("""
        SELECT
            products.id,
            products.name,
            products.slug,
            products.description,
            products.price,
            products.stock,
            products.image,
            products.is_active,
            products.created_at,
            categories.name AS category_name
        FROM products
        LEFT JOIN categories ON categories.id = products.category_id
        ORDER BY products.id ASC
    """).fetchall()

    stats = db.execute("""
        SELECT
            COUNT(*) AS total_products,
            SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS published_products,
            SUM(CASE WHEN stock > 0 AND stock <= 10 THEN 1 ELSE 0 END) AS low_stock_products,
            SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) AS out_of_stock_products
        FROM products
    """).fetchone()

    categories = db.execute("""
        SELECT id, name
        FROM categories
        ORDER BY name ASC
    """).fetchall()

    return render_template(
        "admin/products/index.html",
        active_page="admin_products",
        products=products,
        stats=stats,
        categories=categories
    )

# Create Product
@admin_bp.route("/products/create", methods=["GET", "POST"])
@admin_required
def create_product():

    db = get_db()

    categories = db.execute("""
        SELECT id, name
        FROM categories
        WHERE is_active = 1
        ORDER BY name ASC
    """).fetchall()


    if request.method == "POST":

        name = request.form.get("name", "").strip()

        slug = request.form.get("slug", "").strip()

        if not slug:

            slug = name.lower().strip()

            slug = slug.replace(" ", "-")

            slug = secure_filename(slug)

        category_id = request.form.get("category_id")

        description = request.form.get("description", "").strip()

        price = request.form.get("price", 0)

        stock = request.form.get("stock", 0)

        is_active = request.form.get("is_active", 1)

        image_file = request.files.get("image")


        image_path = None


        if image_file and image_file.filename:

            folder_name = secure_filename(slug)

            upload_folder = os.path.join(
                current_app.root_path,
                "static",
                "images",
                "product",
                folder_name
            )

            os.makedirs(upload_folder, exist_ok=True)


            filename = secure_filename(image_file.filename)

            file_path = os.path.join(upload_folder, filename)

            image_file.save(file_path)


            image_path = f"images/product/{folder_name}/{filename}"


        db.execute("""
            INSERT INTO products (
                category_id,
                name,
                slug,
                description,
                price,
                stock,
                image,
                is_active
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            category_id,
            name,
            slug,
            description,
            price,
            stock,
            image_path,
            is_active
        ))

        db.commit()

        flash("Product created successfully.", "success")

        return redirect(url_for("admin.products"))


    return render_template(
        "admin/products/create.html",
        active_page="admin_products",
        categories=categories
    )


# Edit Product
@admin_bp.route("/products/<int:product_id>/edit", methods=["GET", "POST"])
@admin_required
def edit_product(product_id):

    db = get_db()

    product = db.execute("""
        SELECT *
        FROM products
        WHERE id = ?
    """, (product_id,)).fetchone()

    if product is None:
        flash("Product not found.", "error")
        return redirect(url_for("admin.products"))

    categories = db.execute("""
        SELECT id, name
        FROM categories
        WHERE is_active = 1
        ORDER BY name ASC
    """).fetchall()

    if request.method == "POST":

        name = request.form.get("name", "").strip()
        slug = request.form.get("slug", "").strip()

        if not slug:
            slug = name.lower().strip()
            slug = slug.replace(" ", "-")
            slug = secure_filename(slug)

        category_id = request.form.get("category_id")
        description = request.form.get("description", "").strip()
        price = request.form.get("price", 0)
        stock = request.form.get("stock", 0)
        is_active = request.form.get("is_active", 0)

        image_file = request.files.get("image")

        image_path = product["image"]

        if image_file and image_file.filename:

            folder_name = secure_filename(slug)

            upload_folder = os.path.join(
                current_app.root_path,
                "static",
                "images",
                "product",
                folder_name
            )

            os.makedirs(upload_folder, exist_ok=True)

            filename = secure_filename(image_file.filename)

            file_path = os.path.join(upload_folder, filename)

            image_file.save(file_path)

            image_path = f"images/product/{folder_name}/{filename}"

        db.execute("""
            UPDATE products
            SET
                category_id = ?,
                name = ?,
                slug = ?,
                description = ?,
                price = ?,
                stock = ?,
                image = ?,
                is_active = ?
            WHERE id = ?
        """, (
            category_id,
            name,
            slug,
            description,
            price,
            stock,
            image_path,
            is_active,
            product_id
        ))

        db.commit()

        flash("Product updated successfully.", "success")

        return redirect(url_for("admin.products"))

    return render_template(
        "admin/products/edit.html",
        active_page="admin_products",
        product=product,
        categories=categories
    )


# Delete Product
@admin_bp.route("/products/<int:product_id>/delete", methods=["POST"])
@admin_required
def delete_product(product_id):

    db = get_db()

    product = db.execute("""
        SELECT *
        FROM products
        WHERE id = ?
    """, (product_id,)).fetchone()

    if product is None:
        flash("Product not found.", "error")
        return redirect(url_for("admin.products"))


    # Delete Product Images Folder
    if product["image"]:

        image_path = product["image"]

        parts = image_path.split("/")

        if len(parts) >= 3:

            folder_name = parts[2]

            product_folder = os.path.join(
                current_app.root_path,
                "static",
                "images",
                "product",
                folder_name
            )

            if os.path.exists(product_folder):
                shutil.rmtree(product_folder)


    db.execute("""
        DELETE FROM products
        WHERE id = ?
    """, (product_id,))

    db.commit()

    flash("Product deleted successfully.", "success")

    return redirect(url_for("admin.products"))


# ====================================================
#                   Categories Routes
# ====================================================


# Categories List
@admin_bp.route("/categories")
@admin_required
def categories():

    db = get_db()

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "all")

    query = """
        SELECT
            categories.id,
            categories.name,
            categories.slug,
            categories.description,
            categories.is_active,
            categories.created_at,
            COUNT(products.id) AS products_count
        FROM categories
        LEFT JOIN products ON products.category_id = categories.id
        WHERE 1=1
    """

    params = []

    if search:
        query += """
            AND (
                categories.name LIKE ?
                OR categories.slug LIKE ?
                OR categories.description LIKE ?
            )
        """

        params.extend([
            f"%{search}%",
            f"%{search}%",
            f"%{search}%"
        ])

    if status == "active":
        query += " AND categories.is_active = 1"

    elif status == "hidden":
        query += " AND categories.is_active = 0"

    query += """
        GROUP BY categories.id
        ORDER BY categories.id ASC
    """

    categories = db.execute(query, params).fetchall()

    total_categories = db.execute(
        "SELECT COUNT(*) AS count FROM categories"
    ).fetchone()["count"]

    active_categories_count = db.execute(
        "SELECT COUNT(*) AS count FROM categories WHERE is_active = 1"
    ).fetchone()["count"]

    hidden_categories_count = db.execute(
        "SELECT COUNT(*) AS count FROM categories WHERE is_active = 0"
    ).fetchone()["count"]

    total_products = db.execute(
        "SELECT COUNT(*) AS count FROM products"
    ).fetchone()["count"]

    return render_template(
        "admin/categories/index.html",
        active_page="admin_categories",
        categories=categories,
        total_categories=total_categories,
        active_categories_count=active_categories_count,
        hidden_categories_count=hidden_categories_count,
        total_products=total_products,
        search=search,
        status=status
    )


# Create Category
@admin_bp.route("/categories/create", methods=["GET", "POST"])
@admin_required
def create_category():

    if request.method == "POST":

        name = request.form.get("name", "").strip()
        slug = request.form.get("slug", "").strip()
        description = request.form.get("description", "").strip()
        is_active = request.form.get("is_active", "1")

        if not name or not slug:
            flash("Category name and slug are required.")
            return redirect(url_for("admin.create_category"))

        db = get_db()

        existing_category = db.execute(
            "SELECT id FROM categories WHERE slug = ?",
            (slug,)
        ).fetchone()

        if existing_category:
            flash("Category slug already exists.")
            return redirect(url_for("admin.create_category"))

        db.execute(
            """
            INSERT INTO categories (name, slug, description, is_active)
            VALUES (?, ?, ?, ?)
            """,
            (
                name,
                slug,
                description,
                int(is_active)
            )
        )

        db.commit()

        flash("Category created successfully.")
        return redirect(url_for("admin.categories"))

    return render_template(
        "admin/categories/create.html",
        active_page="admin_categories"
    )


# Edit Category
@admin_bp.route("/categories/<int:category_id>/edit")
@admin_required
def edit_category(category_id):

    db = get_db()

    category = db.execute(
        "SELECT * FROM categories WHERE id = ?",
        (category_id,)
    ).fetchone()

    if category is None:
        flash("Category not found.")
        return redirect(url_for("admin.categories"))

    return render_template(
        "admin/categories/edit.html",
        active_page="admin_categories",
        category=category
    )


# Update Category
@admin_bp.route("/categories/<int:category_id>/update", methods=["POST"])
@admin_required
def update_category(category_id):

    db = get_db()

    name = request.form.get("name", "").strip()
    slug = request.form.get("slug", "").strip()
    description = request.form.get("description", "").strip()
    is_active = request.form.get("is_active", "1")

    if not name or not slug:
        flash("Category name and slug are required.")
        return redirect(url_for("admin.edit_category", category_id=category_id))

    existing_category = db.execute(
        """
        SELECT id FROM categories
        WHERE slug = ?
        AND id != ?
        """,
        (slug, category_id)
    ).fetchone()

    if existing_category:
        flash("Category slug already exists.")
        return redirect(url_for("admin.edit_category", category_id=category_id))

    db.execute(
        """
        UPDATE categories
        SET name = ?, slug = ?, description = ?, is_active = ?
        WHERE id = ?
        """,
        (
            name,
            slug,
            description,
            int(is_active),
            category_id
        )
    )

    db.commit()

    flash("Category updated successfully.")
    return redirect(url_for("admin.categories"))


# Delete Category
@admin_bp.route("/categories/<int:category_id>/delete", methods=["POST"])
@admin_required
def delete_category(category_id):

    db = get_db()

    db.execute(
        "DELETE FROM categories WHERE id = ?",
        (category_id,)
    )

    db.commit()

    flash("Category deleted successfully.")
    return redirect(url_for("admin.categories"))


# ====================================================
#                   Orders Routes
# ====================================================

# Orders List
@admin_bp.route("/orders")
@admin_required
def orders():

    db = get_db()

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "all")
    payment = request.args.get("payment", "all")

    query = """
        SELECT
            orders.id,
            orders.created_at,
            orders.status,
            orders.payment_method,
            orders.total_amount,
            users.full_name,
            users.email,
            COUNT(order_items.id) AS items_count
        FROM orders
        LEFT JOIN users ON users.id = orders.user_id
        LEFT JOIN order_items ON order_items.order_id = orders.id
        WHERE 1=1
    """

    params = []

    if search:
        query += """
            AND (
                orders.id LIKE ?
                OR users.full_name LIKE ?
                OR users.email LIKE ?
            )
        """
        params.extend([f"%{search}%", f"%{search}%", f"%{search}%"])

    if status != "all":
        query += " AND orders.status = ?"
        params.append(status)

    if payment != "all":
        query += " AND orders.payment_method = ?"
        params.append(payment)

    query += """
        GROUP BY orders.id
        ORDER BY orders.id ASC
    """

    orders = db.execute(query, params).fetchall()

    stats = db.execute("""
        SELECT
            COUNT(*) AS total_orders,
            SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_orders,
            SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS shipped_orders,
            SUM(CASE WHEN status = 'canceled' THEN 1 ELSE 0 END) AS canceled_orders
        FROM orders
    """).fetchone()

    return render_template(
        "admin/orders/index.html",
        active_page="admin_orders",
        orders=orders,
        stats=stats,
        search=search,
        status=status,
        payment=payment
    )


# Order Details
@admin_bp.route("/orders/<int:order_id>")
@admin_required
def order_details(order_id):

    db = get_db()

    order = db.execute("""
        SELECT
            orders.id,
            orders.user_id,
            orders.status,
            orders.payment_method,
            orders.total_amount,
            orders.created_at,
            users.full_name,
            users.email
        FROM orders
        LEFT JOIN users ON users.id = orders.user_id
        WHERE orders.id = ?
    """, (order_id,)).fetchone()

    if not order:
        flash("Order not found.", "error")
        return redirect(url_for("admin.orders"))

    items = db.execute("""
        SELECT
            order_items.id,
            order_items.quantity,
            order_items.unit_price,
            order_items.line_total,
            products.name AS product_name,
            products.slug AS product_slug,
            products.image AS product_image,
            categories.name AS category_name
        FROM order_items
        LEFT JOIN products ON products.id = order_items.product_id
        LEFT JOIN categories ON categories.id = products.category_id
        WHERE order_items.order_id = ?
        ORDER BY order_items.id ASC
    """, (order_id,)).fetchall()

    customer_orders_count = db.execute("""
        SELECT COUNT(*) AS total
        FROM orders
        WHERE user_id = ?
    """, (order["user_id"],)).fetchone()

    subtotal = sum(item["line_total"] for item in items)

    return render_template(
        "admin/orders/show.html",
        active_page="admin_orders",
        order=order,
        items=items,
        subtotal=subtotal,
        customer_orders_count=customer_orders_count["total"]
    )

# Edit Order


# ====================================================
#                   Comments Routes
# ====================================================


# Comments List
@admin_bp.route("/comments")
@admin_required
def comments():

    db = get_db()

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "all")

    query = """
        SELECT
            comments.id,
            comments.content,
            comments.is_approved,
            comments.created_at,
            comments.parent_id,
            users.full_name AS user_name,
            users.email AS user_email,
            products.name AS product_name
        FROM comments
        LEFT JOIN users ON users.id = comments.user_id
        LEFT JOIN products ON products.id = comments.product_id
        WHERE comments.parent_id IS NULL
    """

    params = []

    if search:
        query += """
            AND (
                comments.content LIKE ?
                OR users.full_name LIKE ?
                OR users.email LIKE ?
                OR products.name LIKE ?
            )
        """
        params.extend([
            f"%{search}%",
            f"%{search}%",
            f"%{search}%",
            f"%{search}%"
        ])

    if status == "approved":
        query += " AND comments.is_approved = 1"

    elif status == "pending":
        query += " AND comments.is_approved = 0"

    query += " ORDER BY comments.id ASC"

    comments = db.execute(query, params).fetchall()

    stats = db.execute("""
        SELECT
            COUNT(*) AS total_comments,
            SUM(CASE WHEN is_approved = 1 THEN 1 ELSE 0 END) AS approved_comments,
            SUM(CASE WHEN is_approved = 0 THEN 1 ELSE 0 END) AS pending_comments
        FROM comments
        WHERE parent_id IS NULL
    """).fetchone()

    return render_template(
        "admin/comments/index.html",
        active_page="admin_comments",
        comments=comments,
        stats=stats,
        search=search,
        status=status
    )


# Approve Comment
@admin_bp.route("/comments/<int:comment_id>/approve", methods=["POST"])
@admin_required
def approve_comment(comment_id):

    db = get_db()

    db.execute("""
        UPDATE comments
        SET is_approved = 1
        WHERE id = ?
    """, (comment_id,))

    db.commit()

    flash("Comment approved successfully.", "message")

    return redirect(url_for("admin.comments"))


# Comment Details / Reply
@admin_bp.route("/comments/<int:comment_id>/reply")
@admin_required
def comment_details(comment_id):

    db = get_db()

    comment = db.execute("""
        SELECT
            comments.id,
            comments.user_id,
            comments.product_id,
            comments.parent_id,
            comments.content,
            comments.is_approved,
            comments.created_at,
            users.full_name AS user_name,
            users.email AS user_email,
            products.name AS product_name
        FROM comments
        LEFT JOIN users ON users.id = comments.user_id
        LEFT JOIN products ON products.id = comments.product_id
        WHERE comments.id = ?
    """, (comment_id,)).fetchone()

    if comment is None:
        flash("Comment not found.", "error")
        return redirect(url_for("admin.comments"))

    replies = db.execute("""
        SELECT
            comments.id,
            comments.content,
            comments.is_approved,
            comments.created_at,
            users.full_name AS user_name,
            users.email AS user_email
        FROM comments
        LEFT JOIN users ON users.id = comments.user_id
        WHERE comments.parent_id = ?
        ORDER BY comments.id ASC
    """, (comment_id,)).fetchall()

    return render_template(
        "admin/comments/reply.html",
        active_page="admin_comments",
        comment=comment,
        replies=replies
    )


# Edit Comment
@admin_bp.route("/comments/<int:comment_id>/edit", methods=["GET", "POST"])
@admin_required
def edit_comment(comment_id):

    db = get_db()

    comment = db.execute("""
        SELECT
            comments.id,
            comments.user_id,
            comments.product_id,
            comments.content,
            comments.is_approved,
            comments.created_at,
            users.full_name AS user_name,
            users.email AS user_email,
            products.name AS product_name
        FROM comments
        LEFT JOIN users ON users.id = comments.user_id
        LEFT JOIN products ON products.id = comments.product_id
        WHERE comments.id = ?
    """, (comment_id,)).fetchone()

    if comment is None:
        flash("Comment not found.", "error")
        return redirect(url_for("admin.comments"))

    if request.method == "POST":

        content = request.form.get("content", "").strip()
        status = request.form.get("status", "pending")

        is_approved = 1 if status == "approved" else 0

        if not content:
            flash("Comment content is required.", "error")
            return redirect(url_for("admin.edit_comment", comment_id=comment_id))

        db.execute("""
            UPDATE comments
            SET
                content = ?,
                is_approved = ?
            WHERE id = ?
        """, (content, is_approved, comment_id))

        db.commit()

        flash("Comment updated successfully.", "message")

        return redirect(url_for("admin.comments"))

    return render_template(
        "admin/comments/edit.html",
        active_page="admin_comments",
        comment=comment
    )


# Delete Comment
@admin_bp.route("/comments/<int:comment_id>/delete", methods=["POST"])
@admin_required
def delete_comment(comment_id):

    db = get_db()

    db.execute("""
        DELETE FROM comments
        WHERE id = ?
    """, (comment_id,))

    db.commit()

    flash("Comment deleted successfully.", "message")

    return redirect(url_for("admin.comments"))


# ====================================================
#                   Ticket Routes
# ====================================================


# Tickets List
@admin_bp.route("/tickets")
@admin_required
def tickets():

    db = get_db()

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "all")

    query = """
        SELECT
            tickets.id,
            tickets.user_id,
            tickets.subject,
            tickets.message,
            tickets.status,
            tickets.created_at,
            users.full_name AS user_name,
            users.email AS user_email,
            (
                SELECT MAX(ticket_replies.created_at)
                FROM ticket_replies
                WHERE ticket_replies.ticket_id = tickets.id
            ) AS last_reply_at
        FROM tickets
        LEFT JOIN users ON users.id = tickets.user_id
        WHERE 1=1
    """

    params = []

    if search:
        query += """
            AND (
                tickets.id LIKE ?
                OR tickets.subject LIKE ?
                OR tickets.message LIKE ?
                OR users.full_name LIKE ?
                OR users.email LIKE ?
            )
        """

        params.extend([
            f"%{search}%",
            f"%{search}%",
            f"%{search}%",
            f"%{search}%",
            f"%{search}%"
        ])

    if status != "all":
        query += " AND tickets.status = ?"
        params.append(status)

    query += " ORDER BY tickets.created_at DESC"

    tickets = db.execute(query, params).fetchall()

    stats = db.execute("""
        SELECT
            COUNT(*) AS total_tickets,
            SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS open_tickets,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_tickets,
            SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closed_tickets
        FROM tickets
    """).fetchone()

    return render_template(
        "admin/tickets/index.html",
        active_page="admin_tickets",
        tickets=tickets,
        stats=stats,
        search=search,
        status=status
    )


# Ticket Details
@admin_bp.route("/tickets/<int:ticket_id>")
@admin_required
def ticket_details(ticket_id):

    db = get_db()

    ticket = db.execute("""
        SELECT
            tickets.*,
            users.full_name AS user_name,
            users.email AS user_email
        FROM tickets
        LEFT JOIN users ON users.id = tickets.user_id
        WHERE tickets.id = ?
    """, (ticket_id,)).fetchone()

    if ticket is None:
        abort(404)

    replies = db.execute("""
        SELECT
            ticket_replies.*,
            users.full_name AS user_name,
            users.email AS user_email
        FROM ticket_replies
        LEFT JOIN users ON users.id = ticket_replies.user_id
        WHERE ticket_replies.ticket_id = ?
        ORDER BY ticket_replies.created_at ASC
    """, (ticket_id,)).fetchall()

    return render_template(
        "admin/tickets/show.html",
        active_page="admin_tickets",
        ticket=ticket,
        replies=replies
    )


# Reply Ticket
@admin_bp.route("/tickets/<int:ticket_id>/reply", methods=["POST"])
@admin_required
def ticket_reply(ticket_id):

    db = get_db()

    message = request.form.get("message", "").strip()
    status = request.form.get("status", "open")
    close_after_reply = request.form.get("close_after_reply")

    if not message:
        flash("Reply message is required.", "error")
        return redirect(url_for("admin.ticket_details", ticket_id=ticket_id))

    if close_after_reply:
        status = "closed"

    admin_id = session.get("user_id")

    db.execute("""
        INSERT INTO ticket_replies (
            ticket_id,
            user_id,
            message
        )
        VALUES (?, ?, ?)
    """, (ticket_id, admin_id, message))

    db.execute("""
        UPDATE tickets
        SET status = ?
        WHERE id = ?
    """, (status, ticket_id))

    db.commit()

    flash("Ticket reply sent successfully.", "success")

    return redirect(url_for("admin.ticket_details", ticket_id=ticket_id))


# Update Ticket Status
@admin_bp.route("/tickets/<int:ticket_id>/status", methods=["POST"])
@admin_required
def update_ticket_status(ticket_id):

    db = get_db()

    status = request.form.get("status", "open")

    db.execute("""
        UPDATE tickets
        SET status = ?
        WHERE id = ?
    """, (status, ticket_id))

    db.commit()

    flash("Ticket status updated successfully.", "success")

    return redirect(url_for("admin.ticket_details", ticket_id=ticket_id))


# ====================================================
#                   Settings Routes
# ====================================================

# Settings
@admin_bp.route("/settings", methods=["GET", "POST"])
@admin_required
def settings():

    db = get_db()

    if request.method == "POST":

        general_settings = {
            "store_name": request.form.get("store_name", "").strip(),
            "support_email": request.form.get("support_email", "").strip(),
            "phone_number": request.form.get("phone_number", "").strip(),
            "currency": request.form.get("currency", "EUR").strip(),
            "store_status": request.form.get("store_status", "Live").strip(),
            "timezone": request.form.get("timezone", "Europe/Berlin").strip(),
            "store_address": request.form.get("store_address", "").strip(),

            "coming_soon_mode": "1" if request.form.get("coming_soon_mode") else "0",
            "maintenance_mode": "1" if request.form.get("maintenance_mode") else "0",
        }

        for key, value in general_settings.items():

            existing_setting = db.execute("""
                SELECT id
                FROM settings
                WHERE setting_key = ?
            """, (key,)).fetchone()

            if existing_setting:

                db.execute("""
                    UPDATE settings
                    SET
                        setting_value = ?,
                        updated_at = CURRENT_TIMESTAMP
                    WHERE setting_key = ?
                """, (value, key))

            else:

                db.execute("""
                    INSERT INTO settings (
                        setting_key,
                        setting_value,
                        updated_at
                    )
                    VALUES (?, ?, CURRENT_TIMESTAMP)
                """, (key, value))

        db.commit()

        flash("General settings updated successfully.", "success")

        return redirect(url_for("admin.settings"))

    rows = db.execute("""
        SELECT
            setting_key,
            setting_value
        FROM settings
    """).fetchall()

    settings_data = {}

    for row in rows:
        settings_data[row["setting_key"]] = row["setting_value"]

    return render_template(
        "admin/settings.html",
        active_page="admin_settings",
        settings=settings_data
    )


# ====================================================
#                   Sliders Routes
# ====================================================

# Sliders List
@admin_bp.route("/sliders")
@admin_required
def sliders():
    db = get_db()
    search = request.args.get("search", "").strip()
    status = request.args.get("status", "all")

    query = "SELECT * FROM sliders WHERE 1=1"
    params = []

    if search:
        query += " AND (title LIKE ? OR subtitle LIKE ?)"
        params.extend([f"%{search}%", f"%{search}%"])

    if status == "active":
        query += " AND status = 1"
    elif status == "inactive":
        query += " AND status = 0"

    query += " ORDER BY sort_order ASC, id DESC"
    sliders_rows = db.execute(query, params).fetchall()

    return render_template(
        "admin/sliders/index.html",
        active_page="admin_sliders",
        sliders=sliders_rows,
        search=search,
        status=status
    )


# Create Slider
@admin_bp.route("/sliders/create", methods=["GET", "POST"])
@admin_required
def create_slider():
    if request.method == "POST":
        title = request.form.get("title", "").strip()
        subtitle = request.form.get("subtitle", "").strip()
        button_text = request.form.get("button_text", "").strip()
        button_link = request.form.get("button_link", "").strip()
        status = request.form.get("status", "1")
        sort_order = request.form.get("sort_order", "0")

        image_file = request.files.get("image")

        if not title:
            flash("Title is required.", "error")
            return redirect(url_for("admin.create_slider"))

        if not image_file or not image_file.filename:
            flash("Image file is required.", "error")
            return redirect(url_for("admin.create_slider"))

        # Save Image
        upload_folder = os.path.join(
            current_app.root_path,
            "static",
            "images",
            "sliders"
        )
        os.makedirs(upload_folder, exist_ok=True)

        filename = secure_filename(image_file.filename)
        import uuid
        unique_name = f"slide-{uuid.uuid4().hex[:8]}-{filename}"
        file_path = os.path.join(upload_folder, unique_name)
        image_file.save(file_path)

        image_path = f"images/sliders/{unique_name}"

        # Insert to DB
        db = get_db()
        try:
            order_num = int(sort_order)
        except ValueError:
            order_num = 0

        db.execute("""
            INSERT INTO sliders (
                title, subtitle, button_text, button_link, image, status, sort_order
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            title, subtitle, button_text, button_link, image_path, int(status), order_num
        ))
        db.commit()

        flash("Slider created successfully.", "success")
        return redirect(url_for("admin.sliders"))

    return render_template(
        "admin/sliders/create.html",
        active_page="admin_sliders"
    )


# Edit Slider
@admin_bp.route("/sliders/<int:slider_id>/edit", methods=["GET", "POST"])
@admin_required
def edit_slider(slider_id):
    db = get_db()
    slider = db.execute("SELECT * FROM sliders WHERE id = ?", (slider_id,)).fetchone()

    if slider is None:
        flash("Slider not found.", "error")
        return redirect(url_for("admin.sliders"))

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        subtitle = request.form.get("subtitle", "").strip()
        button_text = request.form.get("button_text", "").strip()
        button_link = request.form.get("button_link", "").strip()
        status = request.form.get("status", "1")
        sort_order = request.form.get("sort_order", "0")

        image_file = request.files.get("image")

        if not title:
            flash("Title is required.", "error")
            return redirect(url_for("admin.edit_slider", slider_id=slider_id))

        image_path = slider["image"]

        if image_file and image_file.filename:
            # Save New Image
            upload_folder = os.path.join(
                current_app.root_path,
                "static",
                "images",
                "sliders"
            )
            os.makedirs(upload_folder, exist_ok=True)

            filename = secure_filename(image_file.filename)
            import uuid
            unique_name = f"slide-{uuid.uuid4().hex[:8]}-{filename}"
            file_path = os.path.join(upload_folder, unique_name)
            image_file.save(file_path)

            # Delete old image if it exists and is under images/sliders
            old_file_path = os.path.join(current_app.root_path, "static", slider["image"])
            if os.path.exists(old_file_path) and "images/sliders/" in slider["image"]:
                try:
                    os.remove(old_file_path)
                except Exception:
                    pass

            image_path = f"images/sliders/{unique_name}"

        try:
            order_num = int(sort_order)
        except ValueError:
            order_num = 0

        db.execute("""
            UPDATE sliders
            SET
                title = ?,
                subtitle = ?,
                button_text = ?,
                button_link = ?,
                image = ?,
                status = ?,
                sort_order = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        """, (
            title, subtitle, button_text, button_link, image_path, int(status), order_num, slider_id
        ))
        db.commit()

        flash("Slider updated successfully.", "success")
        return redirect(url_for("admin.sliders"))

    return render_template(
        "admin/sliders/edit.html",
        active_page="admin_sliders",
        slider=slider
    )


# Delete Slider
@admin_bp.route("/sliders/<int:slider_id>/delete", methods=["POST"])
@admin_required
def delete_slider(slider_id):
    db = get_db()
    slider = db.execute("SELECT * FROM sliders WHERE id = ?", (slider_id,)).fetchone()

    if slider is None:
        flash("Slider not found.", "error")
        return redirect(url_for("admin.sliders"))

    # Delete Image file if under images/sliders
    image_path = os.path.join(current_app.root_path, "static", slider["image"])
    if os.path.exists(image_path) and "images/sliders/" in slider["image"]:
        try:
            os.remove(image_path)
        except Exception:
            pass

    db.execute("DELETE FROM sliders WHERE id = ?", (slider_id,))
    db.commit()

    flash("Slider deleted successfully.", "success")
    return redirect(url_for("admin.sliders"))