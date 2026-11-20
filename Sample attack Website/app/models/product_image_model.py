# Product Image Model
# Provides helpers to fetch ordered images for a product

def get_product_images(db, product_id):
    """
    Returns an ordered list of image_url strings for the given product_id.
    Ordered by sort_order ASC, then id ASC.
    """
    rows = db.execute("""
        SELECT image_url
        FROM product_images
        WHERE product_id = ?
        ORDER BY sort_order ASC, id ASC
    """, (product_id,)).fetchall()

    return [row["image_url"] for row in rows]


def get_products_with_images(db, where_clause="", params=()):
    """
    Returns all products (with optional WHERE clause) along with their images array.
    Each product dict will have an 'images' key: list of image_url strings.
    """
    sql = """
        SELECT p.*, c.name AS category_name, c.slug AS category_slug
        FROM products p
        LEFT JOIN categories c ON c.id = p.category_id
    """
    if where_clause:
        sql += " " + where_clause

    product_rows = db.execute(sql, params).fetchall()
    products = []

    for row in product_rows:
        prod = dict(row)
        prod["images"] = get_product_images(db, prod["id"])
        products.append(prod)

    return products
