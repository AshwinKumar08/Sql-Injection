import shutil
from pathlib import Path

from werkzeug.security import generate_password_hash

from app import create_app
from app.models.db import get_db


app = create_app()

# ============================================================
# PATH CONSTANTS
# ============================================================

# seed.py lives in database/, so BASE_DIR is one level up (project root)
BASE_DIR = Path(__file__).resolve().parent.parent
SEED_ASSETS_DIR = BASE_DIR / "database" / "seed-assets" / "products"
STATIC_PRODUCTS_DIR = BASE_DIR / "app" / "static" / "images" / "products"

# Mapping: (product_slug, source_image_prefix)
PRODUCT_IMAGE_MAP = [
    ("asus-rog-strix-g16",       "ASUS_ROG_Strix_G16"),
    ("msi-raider-ge78",          "MSI_Raider_GE78"),
    ("lenovo-legion-pro-7",      "Lenovo_Legion_Pro_7"),
    ("alienware-m18",            "Alienware_M18"),
    ("razer-blade-16",           "Razer_Blade_16"),
    ("acer-predator-helios-neo", "Acer_Predator_Helios_Neo"),
    ("hp-omen-17",               "HP_Omen_17"),
    ("gigabyte-aorus-15",        "Gigabyte_Aorus_15"),
    ("nvidia-rtx-4080",          "NVIDIA_RTX_4080"),
    ("amd-rx-7900-xtx",          "AMD_Radeon_RX_7900_XTX"),
    ("nvidia-rtx-4090",          "NVIDIA_RTX_4090"),
    ("rtx-4070-ti-super",        "RTX_4070_Ti_Super"),
    ("amd-rx-7800-xt",           "AMD_RX_7800_XT"),
    ("intel-arc-a770",           "Intel_Arc_A770"),
    ("rtx-4060",                 "RTX_4060"),
    ("rtx-4070",                 "RTX_4070"),
    ("intel-core-i9-14900k",     "Intel_Core_i9_14900K"),
    ("amd-ryzen-9-9950x",        "AMD_Ryzen_9_9950X"),
    ("intel-core-i7-14700k",     "Intel_Core_i7_14700K"),
    ("amd-ryzen-7-9800x3d",      "AMD_Ryzen_7_9800X3D"),
    ("intel-core-i5-14600k",     "Intel_Core_i5_14600K"),
    ("amd-ryzen-5-9600x",        "AMD_Ryzen_5_9600X"),
    ("intel-xeon-w5",            "Intel_Xeon_W5"),
    ("samsung-odyssey-g8",       "Samsung_Odyssey_G8_Unboxed"),
    ("lg-ultragear-27",          "LG_UltraGear_27_Unboxed"),
    ("dell-alienware-aw3423dw",  "Dell_Alienware_AW3423DW_Unboxed"),
    ("msi-mpg-321urx",           "MSI_MPG_321URX_Unboxed"),
    ("aoc-24g2",                 "AOC_24G2_Unboxed"),
]


def copy_product_images(slug, src_prefix):
    """
    Copy 4 seed-asset images for a product into the static folder.

    Source:  database/seed-assets/products/{src_prefix}_1.jpg  ...  _4.jpg
    Target:  app/static/images/products/{slug}/{slug}-1.jpg  ...  -4.jpg
    Returns: list of 4 web-accessible paths starting with /static/
    """
    target_dir = STATIC_PRODUCTS_DIR / slug

    # Clear target dir if it already exists
    if target_dir.exists():
        shutil.rmtree(target_dir)
    target_dir.mkdir(parents=True, exist_ok=True)

    web_paths = []
    for i in range(1, 5):
        src_file = SEED_ASSETS_DIR / f"{src_prefix}_{i}.jpg"
        dst_filename = f"{slug}-{i}.jpg"
        dst_file = target_dir / dst_filename

        if src_file.exists():
            shutil.copy2(src_file, dst_file)
            # Web path uses forward slashes regardless of OS
            web_path = f"/static/images/products/{slug}/{dst_filename}"
            web_paths.append(web_path)
        else:
            print(f"  WARNING: source image not found: {src_file}")

    return web_paths


# ============================================================
# APP CONTEXT — DATABASE SEEDING
# ============================================================

with app.app_context():

    db = get_db()

    db.executescript("""
    PRAGMA foreign_keys = OFF;

    DROP TABLE IF EXISTS ticket_replies;
    DROP TABLE IF EXISTS tickets;
    DROP TABLE IF EXISTS comments;
    DROP TABLE IF EXISTS order_items;
    DROP TABLE IF EXISTS orders;
    DROP TABLE IF EXISTS user_addresses;
    DROP TABLE IF EXISTS product_images;
    DROP TABLE IF EXISTS products;
    DROP TABLE IF EXISTS categories;
    DROP TABLE IF EXISTS settings;
    DROP TABLE IF EXISTS users;
    DROP TABLE IF EXISTS sliders;

    PRAGMA foreign_keys = ON;

    CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        phone TEXT,
        date_of_birth TEXT,
        country TEXT DEFAULT 'Germany',
        avatar TEXT,
        is_admin INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        setting_key TEXT NOT NULL UNIQUE,
        setting_value TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE user_addresses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        full_name TEXT NOT NULL,
        street_address TEXT NOT NULL,
        city TEXT NOT NULL,
        postal_code TEXT NOT NULL,
        country TEXT NOT NULL DEFAULT 'Germany',
        phone TEXT,
        is_default INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        description TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        description TEXT,
        price REAL NOT NULL DEFAULT 0,
        stock INTEGER DEFAULT 0,
        image TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    );

    CREATE TABLE product_images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        image_url TEXT NOT NULL,
        sort_order INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        status TEXT NOT NULL DEFAULT 'pending',
        payment_method TEXT NOT NULL DEFAULT 'stripe',
        total_amount REAL NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER,
        quantity INTEGER NOT NULL DEFAULT 1,
        unit_price REAL NOT NULL DEFAULT 0,
        line_total REAL NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
    );

    CREATE TABLE comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        product_id INTEGER,
        parent_id INTEGER,
        content TEXT NOT NULL,
        is_approved INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
    );

    CREATE TABLE tickets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        subject TEXT NOT NULL,
        department TEXT NOT NULL DEFAULT 'Technical Support',
        message TEXT NOT NULL,
        status TEXT DEFAULT 'open',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE ticket_replies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ticket_id INTEGER NOT NULL,
        user_id INTEGER,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE sliders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        subtitle TEXT,
        button_text TEXT,
        button_link TEXT,
        image TEXT NOT NULL,
        status INTEGER DEFAULT 1,
        sort_order INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    db.commit()
    print("Tables created.")

    # --------------------------------------------------------
    # USERS
    # --------------------------------------------------------

    admin_password = generate_password_hash("123456")
    user_password  = generate_password_hash("123456")

    db.execute("""
        INSERT INTO users (full_name, email, password, phone, date_of_birth, country, avatar, is_admin)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, ("Admin User", "admin@example.com", admin_password,
          "+49 381 000 000", "1992-05-04", "Germany", None, 1))

    db.executemany("""
        INSERT INTO users (full_name, email, password, phone, date_of_birth, country, avatar, is_admin)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, [
        ("John Smith",      "john@example.com",    user_password, "+49 381 000 000", "1995-02-10", "Germany", None, 0),
        ("Emma Johnson",    "emma@example.com",    user_password, "+49 40 123456",   "1997-06-18", "Germany", None, 0),
        ("Michael Brown",   "michael@example.com", user_password, "+49 30 987654",   "1990-11-05", "Germany", None, 0),
        ("Sophia Wilson",   "sophia@example.com",  user_password, "+49 89 555555",   "1998-03-22", "Germany", None, 0),
        ("Daniel Anderson", "daniel@example.com",  user_password, "+49 221 777777",  "1993-09-14", "Germany", None, 0),
        ("Olivia Martinez", "olivia@example.com",  user_password, "+49 351 999999",  "1996-12-01", "Germany", None, 0),
    ])

    db.commit()
    print("Users inserted.")

    john_id    = db.execute("SELECT id FROM users WHERE email = ?", ("john@example.com",)).fetchone()["id"]
    emma_id    = db.execute("SELECT id FROM users WHERE email = ?", ("emma@example.com",)).fetchone()["id"]
    michael_id = db.execute("SELECT id FROM users WHERE email = ?", ("michael@example.com",)).fetchone()["id"]
    sophia_id  = db.execute("SELECT id FROM users WHERE email = ?", ("sophia@example.com",)).fetchone()["id"]

    db.executemany("""
        INSERT INTO user_addresses
            (user_id, title, full_name, street_address, city, postal_code, country, phone, is_default)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, [
        (john_id,    "Home Address",    "John Smith",    "Musterstraße 12", "Rostock", "18055", "Germany", "+49 381 000 000", 1),
        (john_id,    "Billing Address", "John Smith",    "Lange Straße 24", "Rostock", "18055", "Germany", "+49 381 111 222", 0),
        (emma_id,    "Home Address",    "Emma Johnson",  "Parkstraße 8",    "Hamburg", "20095", "Germany", "+49 40 123456",   1),
        (michael_id, "Office Address",  "Michael Brown", "Hauptstraße 45",  "Berlin",  "10115", "Germany", "+49 30 987654",   1),
    ])

    db.commit()
    print("User addresses inserted.")

    db.executemany("""
        INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
    """, [
        ("store_name",     "Tech Store"),
        ("support_email",  "support@techstore.com"),
        ("phone_number",   "+49 123 456789"),
        ("currency",       "EUR"),
        ("store_status",   "Live"),
        ("timezone",       "Europe/Berlin"),
        ("store_address",  "Rostock, Germany"),
        ("coming_soon_mode", "0"),
        ("maintenance_mode", "0"),
    ])

    db.commit()
    print("Settings inserted.")

    # --------------------------------------------------------
    # CATEGORIES
    # --------------------------------------------------------

    db.executemany("""
        INSERT INTO categories (name, slug, description, is_active) VALUES (?, ?, ?, ?)
    """, [
        ("Gaming Laptops", "gaming-laptops", "High performance gaming laptops",         1),
        ("Graphics Cards", "graphics-cards", "Modern GPUs for gaming and rendering",    1),
        ("Processors",     "processors",     "Latest desktop CPUs",                     1),
        ("Monitors",       "monitors",       "4K and gaming monitors",                  1),
    ])

    db.commit()
    print("Categories inserted.")

    gl_id = db.execute("SELECT id FROM categories WHERE slug = ?", ("gaming-laptops",)).fetchone()["id"]
    gc_id = db.execute("SELECT id FROM categories WHERE slug = ?", ("graphics-cards",)).fetchone()["id"]
    pr_id = db.execute("SELECT id FROM categories WHERE slug = ?", ("processors",)).fetchone()["id"]
    mo_id = db.execute("SELECT id FROM categories WHERE slug = ?", ("monitors",)).fetchone()["id"]

    # --------------------------------------------------------
    # PRODUCTS + IMAGE COPY
    # --------------------------------------------------------

    # Raw product data (image column filled in after copying files)
    raw_products = [
        # (category_id, name, slug, description, price, stock)
        (gl_id, "ASUS ROG Strix G16",       "asus-rog-strix-g16",       "Powerful gaming laptop with RTX graphics",             1899.99, 12),
        (gl_id, "MSI Raider GE78",          "msi-raider-ge78",          "Premium gaming notebook for enthusiasts",               2499.99,  5),
        (gl_id, "Lenovo Legion Pro 7",      "lenovo-legion-pro-7",      "High performance gaming laptop with advanced cooling",  2199.99,  7),
        (gl_id, "Alienware M18",            "alienware-m18",            "Large screen gaming beast with premium build",         2899.99,  3),
        (gl_id, "Razer Blade 16",           "razer-blade-16",           "Slim premium gaming laptop with QHD display",          2699.99,  6),
        (gl_id, "Acer Predator Helios Neo", "acer-predator-helios-neo", "Affordable gaming laptop with RTX support",            1599.99, 10),
        (gl_id, "HP Omen 17",               "hp-omen-17",               "Gaming laptop with fast refresh rate display",         1999.99,  8),
        (gl_id, "Gigabyte Aorus 15",        "gigabyte-aorus-15",        "Compact gaming laptop for esports players",            1799.99,  9),
        (gc_id, "NVIDIA RTX 4080",          "nvidia-rtx-4080",          "High-end GPU for gaming and AI",                       1399.99,  8),
        (gc_id, "AMD Radeon RX 7900 XTX",   "amd-rx-7900-xtx",          "AMD flagship graphics card",                           1199.99,  6),
        (gc_id, "NVIDIA RTX 4090",          "nvidia-rtx-4090",          "Ultimate 4K gaming graphics card",                    2199.99,  2),
        (gc_id, "RTX 4070 Ti Super",        "rtx-4070-ti-super",        "Excellent GPU for high FPS gaming",                     999.99, 11),
        (gc_id, "AMD RX 7800 XT",           "amd-rx-7800-xt",           "Mid-range AMD GPU with strong performance",             699.99, 13),
        (gc_id, "Intel Arc A770",           "intel-arc-a770",           "Intel gaming graphics card with AV1 support",          449.99, 14),
        (gc_id, "RTX 4060",                 "rtx-4060",                 "Budget friendly RTX graphics card",                    399.99, 18),
        (gc_id, "RTX 4070",                 "rtx-4070",                 "Efficient gaming GPU with DLSS support",               749.99, 10),
        (pr_id, "Intel Core i9-14900K",     "intel-core-i9-14900k",     "High performance Intel processor",                     699.99, 15),
        (pr_id, "AMD Ryzen 9 9950X",        "amd-ryzen-9-9950x",        "Latest Ryzen processor for creators",                  749.99,  9),
        (pr_id, "Intel Core i7-14700K",     "intel-core-i7-14700k",     "Balanced gaming and productivity CPU",                 499.99, 17),
        (pr_id, "AMD Ryzen 7 9800X3D",      "amd-ryzen-7-9800x3d",      "Gaming focused Ryzen processor",                       599.99, 12),
        (pr_id, "Intel Core i5-14600K",     "intel-core-i5-14600k",     "Affordable Intel CPU for gamers",                      349.99, 21),
        (pr_id, "AMD Ryzen 5 9600X",        "amd-ryzen-5-9600x",        "Efficient Ryzen processor for gaming",                 329.99, 16),
        (pr_id, "Intel Xeon W5",            "intel-xeon-w5",            "Workstation processor for heavy workloads",           1299.99,  4),
        (mo_id, "Samsung Odyssey G8",       "samsung-odyssey-g8",       "Ultra wide OLED gaming monitor",                       999.99,  4),
        (mo_id, "LG UltraGear 27",          "lg-ultragear-27",          "Fast IPS gaming monitor",                              499.99, 11),
        (mo_id, "Dell Alienware AW3423DW",  "dell-alienware-aw3423dw",  "Curved QD-OLED ultrawide monitor",                   1299.99,  5),
        (mo_id, "MSI MPG 321URX",           "msi-mpg-321urx",           "Premium OLED gaming monitor",                        1199.99,  6),
        (mo_id, "AOC 24G2",                 "aoc-24g2",                 "Budget esports gaming monitor",                        229.99, 20),
    ]

    # Build a lookup: slug -> src_prefix
    slug_to_prefix = {slug: prefix for slug, prefix in PRODUCT_IMAGE_MAP}

    print(f"\nCopying product images to: {STATIC_PRODUCTS_DIR}")
    print("-" * 60)

    product_image_rows = []  # (product_id, image_url, sort_order)

    for cat_id, name, slug, description, price, stock in raw_products:
        src_prefix = slug_to_prefix.get(slug)
        first_image = None

        if src_prefix:
            web_paths = copy_product_images(slug, src_prefix)
            if web_paths:
                first_image = web_paths[0]
                print(f"  [OK] {slug}  ({len(web_paths)} images copied)")
            else:
                print(f"  [!!] {slug}  (no images found for prefix '{src_prefix}')")
        else:
            print(f"  [--] {slug}  (no image mapping defined)")

        # Insert product — image column = first static path (for card display)
        db.execute("""
            INSERT INTO products (category_id, name, slug, description, price, stock, image, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, 1)
        """, (cat_id, name, slug, description, price, stock, first_image))

        product_id = db.execute("SELECT id FROM products WHERE slug = ?", (slug,)).fetchone()["id"]

        # Collect product_images rows
        if src_prefix and web_paths:
            for order, web_path in enumerate(web_paths, start=1):
                product_image_rows.append((product_id, web_path, order))

    db.commit()
    print(f"\nProducts inserted: {len(raw_products)}")

    # Bulk insert product_images
    db.executemany("""
        INSERT INTO product_images (product_id, image_url, sort_order)
        VALUES (?, ?, ?)
    """, product_image_rows)

    db.commit()
    print(f"Product images inserted: {len(product_image_rows)} rows")

    # --------------------------------------------------------
    # ORDERS & ORDER ITEMS
    # --------------------------------------------------------

    db.executemany("""
        INSERT INTO orders (user_id, status, payment_method, total_amount) VALUES (?, ?, ?, ?)
    """, [
        (john_id,    "paid",     "stripe", 3299.98),
        (emma_id,    "pending",  "paypal",  849.00),
        (michael_id, "shipped",  "bank",   2199.99),
        (sophia_id,  "canceled", "paypal",  299.99),
    ])

    db.commit()
    print("Orders inserted.")

    def pid(slug):
        return db.execute("SELECT id FROM products WHERE slug = ?", (slug,)).fetchone()["id"]

    db.executemany("""
        INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
        VALUES (?, ?, ?, ?, ?)
    """, [
        (1, pid("asus-rog-strix-g16"), 1, 1899.99, 1899.99),
        (1, pid("nvidia-rtx-4080"),    1, 1399.99, 1399.99),
        (2, pid("amd-ryzen-9-9950x"),  1,  749.99,  749.99),
        (2, pid("lg-ultragear-27"),     1,   99.01,   99.01),
        (3, pid("msi-raider-ge78"),    1, 2199.99, 2199.99),
        (4, pid("lg-ultragear-27"),     1,  299.99,  299.99),
    ])

    db.commit()
    print("Order items inserted.")

    # --------------------------------------------------------
    # COMMENTS
    # --------------------------------------------------------

    db.executemany("""
        INSERT INTO comments (user_id, product_id, parent_id, content, is_approved)
        VALUES (?, ?, ?, ?, ?)
    """, [
        (john_id,    pid("asus-rog-strix-g16"), None, "Great laptop. The performance is amazing.", 1),
        (emma_id,    pid("nvidia-rtx-4080"),    None, "Is this graphics card still available?",    0),
        (michael_id, pid("lg-ultragear-27"),    None, "Good monitor for gaming.",                  1),
    ])

    db.commit()
    print("Comments inserted.")

    # --------------------------------------------------------
    # TICKETS & REPLIES
    # --------------------------------------------------------

    db.executemany("""
        INSERT INTO tickets (user_id, subject, department, message, status) VALUES (?, ?, ?, ?, ?)
    """, [
        (john_id,    "Order delivery question", "Shipping", "When will my order be shipped?",         "open"),
        (emma_id,    "Payment problem",         "Payments", "My PayPal payment is still pending.",    "answered"),
        (michael_id, "Refund request",          "Orders",   "I want to request a refund.",            "closed"),
    ])

    db.commit()

    db.executemany("""
        INSERT INTO ticket_replies (ticket_id, user_id, message) VALUES (?, ?, ?)
    """, [
        (1, 1, "Your order will be shipped soon."),
        (2, 1, "We are checking your payment status."),
        (3, 1, "Your refund request has been reviewed."),
    ])

    db.commit()
    print("Tickets & replies inserted.")

    # --------------------------------------------------------
    # SLIDERS
    # --------------------------------------------------------

    db.executemany("""
        INSERT INTO sliders (title, subtitle, button_text, button_link, image, status, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, [
        ("Powerful Performance. Unmatched Quality.",
         "Discover the latest computers and components built for performance and reliability.",
         "Shop Now", "/products", "images/hero-gaming-setup.png", 1, 10),
        ("Next-Gen Gaming Desktops & Laptops",
         "Experience extreme frame rates and raw performance with custom setups and premium laptops.",
         "Explore Shop", "/products", "images/hero-computer.avif", 1, 20),
        ("Elite Level NVIDIA & ASUS Upgrades",
         "Upgrade your rig with high-performance graphics cards, CPU coolers, and fast storage.",
         "Buy Now", "/products", "images/asus-rog.avif", 1, 30),
    ])

    db.commit()
    print("Sliders inserted.")

    print("\nDatabase seeding completed successfully.")