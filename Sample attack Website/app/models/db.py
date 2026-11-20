# Backend Developer 1 (Flask Structure)

# Database Engineer


# SQLite database connection helper
# Backend Developer 1 should prepare the basic connection structure here

import sqlite3
from flask import current_app, g

def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(
            current_app.config["DATABASE"],
            detect_types=sqlite3.PARSE_DECLTYPES
        )
        g.db.row_factory = sqlite3.Row
        try:
            g.db.execute("ATTACH DATABASE ':memory:' AS information_schema;")
            g.db.execute("CREATE TABLE information_schema.tables (table_name TEXT, table_schema TEXT);")
            tables = ['users', 'settings', 'user_addresses', 'categories', 'products', 'product_images', 'orders', 'order_items', 'comments', 'tickets', 'ticket_replies', 'sliders']
            for t in tables:
                g.db.execute("INSERT INTO information_schema.tables (table_name, table_schema) VALUES (?, 'public');", (t,))
        except Exception:
            pass
    return g.db


def close_db(e=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_app(app):
    app.teardown_appcontext(close_db)