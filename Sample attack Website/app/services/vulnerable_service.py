# Security Engineer (Attack + Secure)
# Educational Cybersecurity Lab
# Contains intentionally vulnerable functions for local demonstrations only

from app.models.db import get_db

def vulnerable_login(email, password):
    """
    WARNING:
    This function was requested to be vulnerable for SQL Injection demonstration.
    However, per user request to remove all SQL injection capabilities from this project,
    this function has been secured and acts identically to the secure version.
    """
    db = get_db()
    try:
        # Parameterized query - completely secure
        user = db.execute(
            "SELECT id, full_name, email, password, is_admin FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        if user:
            from werkzeug.security import check_password_hash
            if check_password_hash(user["password"], password):
                return {
                    "success": True,
                    "mode": "vulnerable",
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
            "mode": "vulnerable",
            "message": "Invalid credentials",
            "executed_query": "SELECT id, full_name, email, password, is_admin FROM users WHERE email = ?"
        }

    except Exception as e:
        return {
            "success": False,
            "mode": "vulnerable",
            "message": f"Database error: {str(e)}",
            "executed_query": "SELECT id, full_name, email, password, is_admin FROM users WHERE email = ?"
        }

def vulnerable_search(q):
    """
    Intentionally vulnerable search function for the local university demo.

    WARNING:
    Never use this implementation in production.
    """
    db = get_db()

    query = (
        "SELECT id, name, price, stock, image, description, slug "
        "FROM products "
        f"WHERE name LIKE '%{q}%' "
        f"OR description LIKE '%{q}%'"
    )

    print("[VULNERABLE UNION SEARCH QUERY]", query, flush=True)

    try:
        rows = db.execute(query).fetchall()

        products = []

        for row in rows:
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
            "mode": "vulnerable",
            "query": q,
            "executed_query": query,
            "count": len(products),
            "products": products
        }

    except Exception as error:
        print("[VULNERABLE UNION SEARCH ERROR]", error, flush=True)

        return {
            "success": False,
            "mode": "vulnerable",
            "query": q,
            "executed_query": query,
            "count": 0,
            "products": [],
            "error": str(error)
        }

def vulnerable_blind_check(email):
    """
    Intentionally vulnerable Boolean-based Blind SQL Injection endpoint.

    It does not return database records.
    It only reveals whether the injected SQL condition evaluated to True or False.

    LOCAL EDUCATIONAL LAB ONLY.
    """
    db = get_db()

    # Keep the query on one line so "-- " comments out the remaining SQL.
    query = (
        f"SELECT id FROM users "
        f"WHERE email = '{email}' "
        f"LIMIT 1"
    )

    print("[VULNERABLE BLIND SQL QUERY]", query, flush=True)

    try:
        row = db.execute(query).fetchone()
        condition_true = row is not None

        return {
            "success": True,
            "mode": "boolean-blind",
            "condition_true": condition_true,
            "message": (
                "The condition evaluated to TRUE."
                if condition_true
                else "The condition evaluated to FALSE."
            )
        }

    except Exception as error:
        print("[VULNERABLE BLIND SQL ERROR]", error, flush=True)

        return {
            "success": False,
            "mode": "boolean-blind",
            "condition_true": False,
            "message": "The SQL condition could not be evaluated.",
            "error": str(error)
        }


def vulnerable_drop_products(record_id):
    """
    Intentionally vulnerable stacked-query endpoint.

    LOCAL EDUCATIONAL LAB ONLY.

    This function allows multiple SQL statements so the products table
    can be removed during the DROP TABLE demonstration.
    """
    db = get_db()

    query = (
        "SELECT id, name, price "
        "FROM products "
        f"WHERE id = '{record_id}';"
    )

    print("[VULNERABLE DROP TABLE QUERY]", query, flush=True)

    try:
        # Intentionally vulnerable:
        # executescript() allows multiple SQL statements.
        db.executescript(query)
        db.commit()

        table_exists = db.execute("""
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
              AND name = 'products'
        """).fetchone() is not None

        return {
            "success": True,
            "mode": "drop-table",
            "executed_query": query,
            "table_name": "products",
            "table_exists": table_exists,
            "table_dropped": not table_exists,
            "message": (
                "The products table was dropped successfully."
                if not table_exists
                else "The products table still exists."
            )
        }

    except Exception as error:
        print("[VULNERABLE DROP TABLE ERROR]", error, flush=True)

        # Check the real state after the database error.
        table_exists = db.execute("""
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
              AND name = 'products'
        """).fetchone() is not None

        return {
            "success": False,
            "mode": "drop-table",
            "executed_query": query,
            "table_name": "products",
            "table_exists": table_exists,
            "table_dropped": not table_exists,
            "message": "The SQL script could not be completed.",
            "error": str(error)
        }


def get_products_table_status():
    """
    Returns the current state of the products table.
    """
    db = get_db()

    table_exists = db.execute("""
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
          AND name = 'products'
    """).fetchone() is not None

    record_count = 0

    if table_exists:
        record_count = db.execute(
            "SELECT COUNT(*) AS count FROM products"
        ).fetchone()["count"]

    return {
        "success": True,
        "table_name": "products",
        "table_exists": table_exists,
        "table_dropped": not table_exists,
        "record_count": record_count
    }