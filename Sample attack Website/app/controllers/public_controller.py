# Backend Developer 1 (Flask Structure)
import os
import uuid
from flask import Blueprint, render_template, session, redirect, url_for, request, flash , current_app


from werkzeug.utils import secure_filename
from werkzeug.security import check_password_hash, generate_password_hash

from app.middlewares import login_required

from app.models.db import get_db

public_bp = Blueprint("public", __name__)


# ====================================================
#                   Home Page Routes
# ====================================================


# Home Page
@public_bp.route("/")
def home():
    db = get_db()
    products = db.execute("SELECT * FROM products WHERE is_active = 1 LIMIT 8").fetchall()
    return render_template("public/index.html", products=products)


# ====================================================
#                   Product Routes
# ====================================================


# Products Page
@public_bp.route("/products")
def products():
    db = get_db()

    # Read the optional product_id parameter.
    product_id = request.args.get("product_id")

    if product_id:

        # VULNERABLE 
        query = (
            "SELECT p.*, c.slug AS category_slug, c.name AS category_name "
            "FROM products p "
            "LEFT JOIN categories c ON c.id = p.category_id "
            f"WHERE p.id = '{product_id}' AND p.is_active = 1"
        )

        print("[VULNERABLE BLIND QUERY]", query, flush=True)

        try:
            products_rows = db.execute(query).fetchall()

        except Exception as error:
            print("[VULNERABLE BLIND QUERY ERROR]", error, flush=True)

            products_rows = []

        # SECURE
        # query = (
        #     "SELECT p.*, c.slug AS category_slug, c.name AS category_name "
        #     "FROM products p "
        #     "LEFT JOIN categories c ON c.id = p.category_id "
        #     "WHERE p.id = ? AND p.is_active = 1"
        # )
        #
        # print(
        #     "[SECURE PARAMETERIZED QUERY]",
        #     query,
        #     "PARAMETERS:",
        #     (product_id,),
        #     flush=True
        # )
        #
        # try:
        #     products_rows = db.execute(
        #         query,
        #         (product_id,)
        #     ).fetchall()
        #
        # except Exception as error:
        #     print("[SECURE QUERY ERROR]", error, flush=True)
        #     products_rows = []

    else:
        products_rows = db.execute("""
            SELECT p.*, c.slug AS category_slug, c.name AS category_name
            FROM products p
            LEFT JOIN categories c ON c.id = p.category_id
            WHERE p.is_active = 1
        """).fetchall()

    products = []

    for row in products_rows:
        prod = dict(row)

        # Extract the first word of the product name as the brand.
        product_name = prod.get("name", "")
        name_parts = product_name.strip().split()

        prod["brand"] = name_parts[0].lower() if name_parts else ""

        # Determine the frontend category group.
        category_slug = prod.get("category_slug")
        category_group = "other"

        if category_slug == "gaming-laptops":
            category_group = "laptops"

        elif category_slug in ["graphics-cards", "processors"]:
            category_group = "components"

        elif category_slug == "monitors":
            category_group = "monitors"

        prod["category_group"] = category_group
        products.append(prod)

    return render_template(
        "public/products.html",
        products=products,
        load_product_css=True
    )


# Product Detail Page
@public_bp.route("/products/<slug>")
def product_detail(slug):
    db = get_db()
    product = None
    
    # Try slug first
    product = db.execute("""
        SELECT products.*, categories.name as category_name 
        FROM products 
        LEFT JOIN categories ON categories.id = products.category_id 
        WHERE products.slug = ?
    """, (slug,)).fetchone()
    
    if not product:
        # Try as ID
        try:
            prod_id = int(slug)
            product = db.execute("""
                SELECT products.*, categories.name as category_name 
                FROM products 
                LEFT JOIN categories ON categories.id = products.category_id 
                WHERE products.id = ?
            """, (prod_id,)).fetchone()
        except ValueError:
            pass

    # Fetch ordered gallery images from product_images table
    images = []
    if product:
        img_rows = db.execute("""
            SELECT image_url FROM product_images
            WHERE product_id = ?
            ORDER BY sort_order ASC, id ASC
        """, (product["id"],)).fetchall()
        images = [row["image_url"] for row in img_rows]

        # Fallback: if no gallery images exist, use the product.image column
        if not images and product["image"]:
            images = [product["image"]]

    return render_template(
        "public/product-detail.html",
        product=product,
        images=images,
        load_product_css=True
    )


# Redirect legacy product-detail URLs for SEO compatibility
@public_bp.route("/product-detail")
@public_bp.route("/product-detail/<slug>")
def legacy_product_detail_redirect(slug=None):
    db = get_db()
    if slug:
        # Try slug
        product = db.execute("SELECT slug FROM products WHERE slug = ?", (slug,)).fetchone()
        if not product:
            try:
                prod_id = int(slug)
                product = db.execute("SELECT slug FROM products WHERE id = ?", (prod_id,)).fetchone()
            except ValueError:
                pass
        
        target_slug = product["slug"] if product else slug
        return redirect(url_for("public.product_detail", slug=target_slug), code=301)
    
    # Check query params
    product_id = request.args.get("id")
    product_slug = request.args.get("slug")
    if product_id:
        try:
            product = db.execute("SELECT slug FROM products WHERE id = ?", (int(product_id),)).fetchone()
            if product:
                return redirect(url_for("public.product_detail", slug=product["slug"]), code=301)
        except ValueError:
            pass
    elif product_slug:
        product = db.execute("SELECT slug FROM products WHERE slug = ?", (product_slug,)).fetchone()
        if product:
            return redirect(url_for("public.product_detail", slug=product["slug"]), code=301)
            
    return redirect(url_for("public.products"), code=301)


# Categories Page
@public_bp.route("/categories")
def categories():
    return redirect(url_for("public.category_detail", slug="laptops"))


# Search Page
@public_bp.route("/search")
def search():
    db = get_db()
    q = request.args.get("q", "").strip()
    if q:
        products = db.execute("""
            SELECT * FROM products 
            WHERE is_active = 1 AND (name LIKE ? OR description LIKE ?)
        """, (f"%{q}%", f"%{q}%")).fetchall()
    else:
        products = db.execute("SELECT * FROM products WHERE is_active = 1").fetchall()
        
    return render_template(
        "public/search.html",
        products=products,
        query=q,
        load_search_css=True
    )


# Compare Page
@public_bp.route("/compare")
def compare():
    return render_template("public/compare.html")


# Wishlist Page
@public_bp.route("/wishlist")
def wishlist():
    return render_template("public/wishlist.html")


# ====================================================
#                   Cart & Checkout Routes
# ====================================================


# Cart Page
@public_bp.route("/cart")
def cart():
    return render_template("public/cart.html")


# Checkout Page
@public_bp.route("/checkout")
@login_required
def checkout():
    return render_template("public/checkout.html")


# ====================================================
#                   Brand Routes
# ====================================================


# Brands Page
@public_bp.route("/brands")
def brands():
    return render_template("public/brands.html")


# Brand Detail Page
@public_bp.route("/brand-detail")
def brand_detail():
    return render_template("public/brand-detail.html")


# ====================================================
#                   Information Pages Routes
# ====================================================


# About Page
@public_bp.route("/about")
def about():
    return render_template("public/about.html")


# Contact Page
@public_bp.route("/contact-us")
def contact_us():
    return render_template("public/contact.html")


# FAQ Page
@public_bp.route("/faq")
def faq():
    return render_template("public/faq.html")


# Terms Page
@public_bp.route("/terms")
def terms():
    return render_template("public/terms.html")


# Sitemap Page
@public_bp.route("/sitemap")
def sitemap():
    return render_template("public/sitemap.html")


# Track Order Page
@public_bp.route("/track-order")
def track_order():
    return render_template("public/track-order.html")


# ====================================================
#                   Blog Routes
# ====================================================


# Blog Page
@public_bp.route("/blog")
def blog():
    return render_template("public/blog.html")


# Blog Post Page
@public_bp.route("/blog-post")
def blog_post():
    return render_template("public/blog-post.html")


# ====================================================
#                   Authentication Routes
# ====================================================


# Forgot Password Page
@public_bp.route("/forgot-password")
def forgot_password():
    return render_template("auth/forgot-password.html")


# ====================================================
#                   Error / System Routes
# ====================================================


# 404 Error Page
@public_bp.app_errorhandler(404)
def not_found(error):

    return render_template(
        "public/404.html",
        hide_header=True,
        hide_navbar=True,
        hide_footer=True
    ), 404


# Coming Soon Page
@public_bp.route("/coming-soon")
def coming_soon():
    return render_template(
        "public/coming-soon.html",
        hide_header=True,
        hide_navbar=True,
        hide_footer=True
    )


# Maintenance Page
@public_bp.route("/maintenance")
def maintenance():
    return render_template(
        "public/maintenance.html",
        hide_header=True,
        hide_navbar=True,
        hide_footer=True
    )


# ====================================================
#                   User Dashboard Routes
# ====================================================


# User Dashboard Page
@public_bp.route("/dashboard")
@login_required
def user_dashboard():

    db = get_db()
    user_id = session["user_id"]

    user = db.execute("""
        SELECT *
        FROM users
        WHERE id = ?
    """, (user_id,)).fetchone()

    stats = db.execute("""
        SELECT
            COUNT(*) AS total_orders,
            SUM(CASE WHEN status IN ('paid', 'delivered', 'completed') THEN 1 ELSE 0 END) AS completed_orders,
            SUM(CASE WHEN status IN ('shipping', 'shipped', 'in_delivery') THEN 1 ELSE 0 END) AS delivery_orders
        FROM orders
        WHERE user_id = ?
    """, (user_id,)).fetchone()

    recent_orders = db.execute("""
        SELECT
            id,
            status,
            total_amount,
            created_at
        FROM orders
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 3
    """, (user_id,)).fetchall()

    return render_template(
        "user/dashboard.html",
        active_page="user_dashboard",
        user=user,
        stats=stats,
        recent_orders=recent_orders,
        wishlist_count=0,
        default_address=None,
        load_dashboard_css=True
    )


# User Orders Page
@public_bp.route("/orders")
@login_required
def user_orders():

    db = get_db()

    user_id = session.get("user_id")

    search = request.args.get("search", "").strip()
    status = request.args.get("status", "all")
    sort = request.args.get("sort", "latest")

    query = """
        SELECT
            id,
            status,
            total_amount,
            created_at
        FROM orders
        WHERE user_id = ?
    """

    params = [user_id]

    if search:
        query += " AND id LIKE ?"
        params.append(f"%{search}%")

    if status != "all":
        query += " AND status = ?"
        params.append(status)

    if sort == "oldest":
        query += " ORDER BY id ASC"
    elif sort == "highest":
        query += " ORDER BY total_amount DESC"
    elif sort == "lowest":
        query += " ORDER BY total_amount ASC"
    else:
        query += " ORDER BY id DESC"

    orders_rows = db.execute(query, params).fetchall()

    orders = []

    for order in orders_rows:

        items = db.execute("""
            SELECT
                order_items.quantity,
                order_items.price,
                products.name,
                products.description,
                products.image
            FROM order_items
            LEFT JOIN products ON products.id = order_items.product_id
            WHERE order_items.order_id = ?
        """, (order["id"],)).fetchall()

        orders.append({
            "id": order["id"],
            "status": order["status"],
            "total_amount": order["total_amount"],
            "created_at": order["created_at"],
            "items": items
        })

    return render_template(
        "user/orders.html",
        orders=orders,
        search=search,
        status=status,
        sort=sort,
        load_dashboard_css=True
    )

# User order detail page
@public_bp.route("/order-detail")
@login_required
def user_order_detail():
    return render_template("user/order-detail.html",
    load_dashboard_css=True
    )


# User addresses page
@public_bp.route("/addresses")
@login_required
def user_addresses():

    db = get_db()

    addresses = db.execute("""
        SELECT *
        FROM user_addresses
        WHERE user_id = ?
        ORDER BY is_default DESC, id DESC
    """, (session["user_id"],)).fetchall()

    return render_template(
        "user/addresses.html",
        addresses=addresses,
        load_dashboard_css=True
    )


# Store address
@public_bp.route("/addresses/store", methods=["POST"])
@login_required
def store_address():

    db = get_db()

    is_default = 1 if request.form.get("is_default") else 0

    if is_default:
        db.execute("""
            UPDATE user_addresses
            SET is_default = 0
            WHERE user_id = ?
        """, (session["user_id"],))

    db.execute("""
        INSERT INTO user_addresses (
            user_id,
            title,
            full_name,
            street_address,
            city,
            postal_code,
            country,
            phone,
            is_default
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        session["user_id"],
        request.form.get("title", "").strip(),
        request.form.get("full_name", "").strip(),
        request.form.get("street_address", "").strip(),
        request.form.get("city", "").strip(),
        request.form.get("postal_code", "").strip(),
        request.form.get("country", "").strip(),
        request.form.get("phone", "").strip(),
        is_default
    ))

    db.commit()

    flash("Address saved successfully.", "success")

    return redirect(url_for("public.user_addresses"))


# Delete address
@public_bp.route("/addresses/<int:address_id>/delete", methods=["POST"])
@login_required
def delete_address(address_id):

    db = get_db()

    db.execute("""
        DELETE FROM user_addresses
        WHERE id = ?
        AND user_id = ?
    """, (address_id, session["user_id"]))

    db.commit()

    flash("Address deleted successfully.", "success")

    return redirect(url_for("public.user_addresses"))


# Set default address
@public_bp.route("/addresses/<int:address_id>/default", methods=["POST"])
@login_required
def set_default_address(address_id):

    db = get_db()

    address = db.execute("""
        SELECT id
        FROM user_addresses
        WHERE id = ?
        AND user_id = ?
    """, (address_id, session["user_id"])).fetchone()

    if not address:
        flash("Address not found.", "error")
        return redirect(url_for("public.user_addresses"))

    db.execute("""
        UPDATE user_addresses
        SET is_default = 0
        WHERE user_id = ?
    """, (session["user_id"],))

    db.execute("""
        UPDATE user_addresses
        SET is_default = 1
        WHERE id = ?
        AND user_id = ?
    """, (address_id, session["user_id"]))

    db.commit()

    flash("Default address updated successfully.", "success")

    return redirect(url_for("public.user_addresses"))


# User Account Details Page
ALLOWED_AVATAR_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}


def allowed_avatar_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_AVATAR_EXTENSIONS


def delete_user_avatar(avatar_path):
    if not avatar_path:
        return

    full_path = os.path.join(current_app.root_path, "static", avatar_path)

    if os.path.exists(full_path):
        os.remove(full_path)


# User Account Page
@public_bp.route("/account")
@login_required
def user_account():

    db = get_db()

    user = db.execute("""
        SELECT *
        FROM users
        WHERE id = ?
    """, (session["user_id"],)).fetchone()

    full_name_parts = user["full_name"].split(" ", 1)

    first_name = full_name_parts[0] if len(full_name_parts) > 0 else ""
    last_name = full_name_parts[1] if len(full_name_parts) > 1 else ""

    return render_template(
        "user/account.html",
        user=user,
        first_name=first_name,
        last_name=last_name,
        load_dashboard_css=True
    )


# Update User Account Page
@public_bp.route("/account/update", methods=["POST"])
@login_required
def update_user_account():

    db = get_db()

    first_name = request.form.get("first_name", "").strip()
    last_name = request.form.get("last_name", "").strip()
    phone = request.form.get("phone", "").strip()
    date_of_birth = request.form.get("date_of_birth", "").strip()
    country = request.form.get("country", "Germany").strip()

    full_name = f"{first_name} {last_name}".strip()

    if not full_name:
        flash("Full name is required.", "error")
        return redirect(url_for("public.user_account"))

    db.execute("""
        UPDATE users
        SET
            full_name = ?,
            phone = ?,
            date_of_birth = ?,
            country = ?
        WHERE id = ?
    """, (
        full_name,
        phone,
        date_of_birth,
        country,
        session["user_id"]
    ))

    db.commit()

    flash("Account details updated successfully.", "success")

    return redirect(url_for("public.user_account"))


# Update User Photo Page
@public_bp.route("/account/photo", methods=["POST"])
@login_required
def update_user_photo():

    db = get_db()

    user = db.execute("""
        SELECT avatar
        FROM users
        WHERE id = ?
    """, (session["user_id"],)).fetchone()

    avatar = request.files.get("avatar")

    if not avatar or avatar.filename == "":
        flash("Please choose an image.", "error")
        return redirect(url_for("public.user_account"))

    if not allowed_avatar_file(avatar.filename):
        flash("Only PNG, JPG, JPEG and WEBP files are allowed.", "error")
        return redirect(url_for("public.user_account"))

    upload_folder = os.path.join(
        current_app.root_path,
        "static",
        "images",
        "user-avatars"
    )

    os.makedirs(upload_folder, exist_ok=True)

    original_filename = secure_filename(avatar.filename)
    extension = original_filename.rsplit(".", 1)[1].lower()
    filename = f"user-{session['user_id']}-{uuid.uuid4().hex}.{extension}"

    avatar.save(os.path.join(upload_folder, filename))

    new_avatar_path = f"images/user-avatars/{filename}"

    delete_user_avatar(user["avatar"])

    db.execute("""
        UPDATE users
        SET avatar = ?
        WHERE id = ?
    """, (
        new_avatar_path,
        session["user_id"]
    ))

    db.commit()

    flash("Profile photo updated successfully.", "success")

    return redirect(url_for("public.user_account"))


# Delete User Photo Page
@public_bp.route("/account/photo/delete", methods=["POST"])
@login_required
def delete_account_photo():

    db = get_db()

    user = db.execute("""
        SELECT avatar
        FROM users
        WHERE id = ?
    """, (session["user_id"],)).fetchone()

    delete_user_avatar(user["avatar"])

    db.execute("""
        UPDATE users
        SET avatar = NULL
        WHERE id = ?
    """, (session["user_id"],))

    db.commit()

    flash("Profile photo removed successfully.", "success")

    return redirect(url_for("public.user_account"))


# User change password page
@public_bp.route("/change-password", methods=["GET", "POST"])
@login_required
def change_password():

    db = get_db()

    if request.method == "POST":

        current_password = request.form.get("current_password", "").strip()
        new_password = request.form.get("new_password", "").strip()
        confirm_password = request.form.get("confirm_password", "").strip()

        user = db.execute("""
            SELECT id, password
            FROM users
            WHERE id = ?
        """, (session["user_id"],)).fetchone()

        if not user:
            flash("User not found.", "error")
            return redirect(url_for("public.change_password"))

        if not check_password_hash(user["password"], current_password):
            flash("Current password is incorrect.", "error")
            return redirect(url_for("public.change_password"))

        if len(new_password) < 8:
            flash("New password must be at least 8 characters.", "error")
            return redirect(url_for("public.change_password"))

        if new_password != confirm_password:
            flash("New password and confirmation do not match.", "error")
            return redirect(url_for("public.change_password"))

        hashed_password = generate_password_hash(new_password)

        db.execute("""
            UPDATE users
            SET password = ?
            WHERE id = ?
        """, (hashed_password, session["user_id"]))

        db.commit()

        flash("Password updated successfully.", "success")
        return redirect(url_for("public.change_password"))

    return render_template(
        "user/change-password.html",
        load_dashboard_css=True
    )


# User Support Tickets Page
@public_bp.route("/support")
@login_required
def user_support():

    db = get_db()

    tickets = db.execute("""
        SELECT
            tickets.*,
            (
                SELECT MAX(ticket_replies.created_at)
                FROM ticket_replies
                WHERE ticket_replies.ticket_id = tickets.id
            ) AS last_reply_at
        FROM tickets
        WHERE user_id = ?
        ORDER BY id DESC
    """, (session["user_id"],)).fetchall()

    stats = db.execute("""
        SELECT
            COUNT(*) AS total_tickets,
            SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS open_tickets,
            SUM(CASE WHEN status = 'answered' THEN 1 ELSE 0 END) AS answered_tickets,
            SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closed_tickets
        FROM tickets
        WHERE user_id = ?
    """, (session["user_id"],)).fetchone()

    return render_template(
        "user/support.html",
        tickets=tickets,
        stats=stats,
        load_dashboard_css=True
    )


# Store Support Ticket
@public_bp.route("/support/store", methods=["POST"])
@login_required
def store_support_ticket():

    subject = request.form.get("subject", "").strip()
    department = request.form.get("department", "").strip()
    message = request.form.get("message", "").strip()

    if not subject or not department or not message:
        flash("Please fill in all ticket fields.", "error")
        return redirect(url_for("public.user_support"))

    db = get_db()

    db.execute("""
        INSERT INTO tickets (
            user_id,
            subject,
            department,
            message,
            status
        )
        VALUES (?, ?, ?, ?, ?)
    """, (
        session["user_id"],
        subject,
        department,
        message,
        "open"
    ))

    db.commit()

    flash("Your support ticket has been created successfully.", "success")

    return redirect(url_for("public.user_support"))


# User Support Ticket Details
@public_bp.route("/support/<int:ticket_id>")
@login_required
def user_support_show(ticket_id):

    db = get_db()

    ticket = db.execute("""
        SELECT *
        FROM tickets
        WHERE id = ?
        AND user_id = ?
    """, (ticket_id, session["user_id"])).fetchone()

    if ticket is None:
        abort(404)

    replies = db.execute("""
        SELECT
            ticket_replies.*,
            users.full_name AS user_name,
            users.is_admin AS is_admin
        FROM ticket_replies
        LEFT JOIN users ON users.id = ticket_replies.user_id
        WHERE ticket_replies.ticket_id = ?
        ORDER BY ticket_replies.id ASC
    """, (ticket_id,)).fetchall()

    return render_template(
        "user/support-show.html",
        ticket=ticket,
        replies=replies,
        load_dashboard_css=True
    )


# Store User Ticket Reply
@public_bp.route("/support/<int:ticket_id>/reply", methods=["POST"])
@login_required
def user_support_reply(ticket_id):

    db = get_db()

    ticket = db.execute("""
        SELECT id
        FROM tickets
        WHERE id = ?
        AND user_id = ?
    """, (ticket_id, session["user_id"])).fetchone()

    if ticket is None:
        abort(404)

    message = request.form.get("message", "").strip()

    if not message:
        flash("Please write a reply message.", "error")
        return redirect(url_for("public.user_support_show", ticket_id=ticket_id))

    db.execute("""
        INSERT INTO ticket_replies (
            ticket_id,
            user_id,
            message
        )
        VALUES (?, ?, ?)
    """, (
        ticket_id,
        session["user_id"],
        message
    ))

    db.execute("""
        UPDATE tickets
        SET status = 'open'
        WHERE id = ?
    """, (ticket_id,))

    db.commit()

    flash("Your reply has been sent successfully.", "success")

    return redirect(url_for("public.user_support_show", ticket_id=ticket_id))


# Invoice Page
@public_bp.route("/invoice")
@login_required
def invoice():
    return render_template("user/invoice.html",
    load_dashboard_css=True
    )


# Category Detail Page
@public_bp.route("/category/<slug>")
def category_detail(slug):
    db = get_db()
    
    # Map frontend slugs to database categories
    db_slug = slug
    if slug == "laptops":
        db_slug = "gaming-laptops"
    elif slug == "components":
        db_slug = "graphics-cards"
        
    category_row = db.execute("""
        SELECT * FROM categories WHERE slug = ?
    """, (db_slug,)).fetchone()
    
    if not category_row:
        # Fallback placeholder for non-existing database categories (e.g., desktops, peripherals)
        name = slug.replace("-", " ").title()
        category = {
            "id": None,
            "name": name,
            "slug": slug,
            "description": f"Discover our premium collection of {name.lower()} built for performance and reliability."
        }
        products = []
    else:
        category = dict(category_row)
        
        # Merge CPU and GPU under "Components" if requested
        if slug == "components":
            category["name"] = "Components"
            category["description"] = "Latest desktop CPUs, high-end graphics cards, and internal hardware."
            products = db.execute("""
                SELECT p.*, c.name as category_name 
                FROM products p
                LEFT JOIN categories c ON c.id = p.category_id
                WHERE p.category_id IN (
                    SELECT id FROM categories WHERE slug IN ('graphics-cards', 'processors')
                ) AND p.is_active = 1
            """).fetchall()
        else:
            products = db.execute("""
                SELECT p.*, c.name as category_name
                FROM products p
                LEFT JOIN categories c ON c.id = p.category_id
                WHERE p.category_id = ? AND p.is_active = 1
            """, (category["id"],)).fetchall()
            
    return render_template(
        "public/categories.html",
        category=category,
        products=products,
        load_product_css=True
    )