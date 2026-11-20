# Security Engineer (Attack + Secure)
# Completely Secure Service Implementation - No SQL Injection vulnerable functions

from app.models.db import get_db

def secure_login(email, password):
    """
    Securely authenticate user using parameterized queries to prevent SQL Injection.
    """
    db = get_db()
    try:
        # Parameterized query - completely secure
        user = db.execute(
            "SELECT id, full_name, email, password, is_admin FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        if user:
            # We are reusing existing auth mechanism or check
            from werkzeug.security import check_password_hash
            if check_password_hash(user["password"], password):
                return {
                    "success": True,
                    "mode": "secure",
                    "message": "Login successful",
                    "executed_query": "SELECT id, full_name, email, password, is_admin FROM users WHERE email = ?",
                    "user": {
                        "id": user["id"],
                        "full_name": user["full_name"],
                        "email": user["email"]
                    }
                }
        
        return {
            "success": False,
            "mode": "secure",
            "message": "Invalid credentials",
            "executed_query": "SELECT id, full_name, email, password, is_admin FROM users WHERE email = ?"
        }

    except Exception as e:
        return {
            "success": False,
            "mode": "secure",
            "message": f"Database error: {str(e)}",
            "executed_query": "SELECT id, full_name, email, password, is_admin FROM users WHERE email = ?"
        }


def secure_search(q):
    """
    Securely search products using parameterized queries to prevent SQL Injection.
    """
    db = get_db()
    try:
        # Parameterized search - completely secure
        search_query = "%" + q + "%"
        products_rows = db.execute(
            "SELECT id, name, price, stock, image, description, slug FROM products WHERE name LIKE ? OR description LIKE ?",
            (search_query, search_query)
        ).fetchall()

        products = []
        for row in products_rows:
            products.append({
                "id": row["id"],
                "name": row["name"],
                "price": row["price"],
                "stock": row["stock"],
                "image": row["image"],
                "description": row["description"],
                "slug": row["slug"]
            })

        return {
            "success": True,
            "mode": "secure",
            "query": q,
            "executed_query": "SELECT id, name, price, stock, image, description FROM products WHERE name LIKE ? OR description LIKE ?",
            "count": len(products),
            "products": products
        }

    except Exception as e:
        return {
            "success": False,
            "mode": "secure",
            "query": q,
            "executed_query": "SELECT id, name, price, stock, image, description FROM products WHERE name LIKE ? OR description LIKE ?",
            "error": str(e)
        }