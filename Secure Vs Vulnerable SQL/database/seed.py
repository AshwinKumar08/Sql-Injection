from werkzeug.security import generate_password_hash

from app import create_app
from app.models.db import get_db


app = create_app()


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

    admin_password = generate_password_hash("123456")
    user_password = generate_password_hash("123456")

    db.execute("""
        INSERT INTO users (
            full_name,
            email,
            password,
            phone,
            date_of_birth,
            country,
            avatar,
            is_admin
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        "Admin User",
        "admin@example.com",
        admin_password,
        "+49 381 000 000",
        "1992-05-04",
        "Germany",
        None,
        1
    ))

    users = [
        ("John Smith", "john@example.com", user_password, "+49 381 000 000", "1995-02-10", "Germany", None, 0),
        ("Emma Johnson", "emma@example.com", user_password, "+49 40 123456", "1997-06-18", "Germany", None, 0),
        ("Michael Brown", "michael@example.com", user_password, "+49 30 987654", "1990-11-05", "Germany", None, 0),
        ("Sophia Wilson", "sophia@example.com", user_password, "+49 89 555555", "1998-03-22", "Germany", None, 0),
        ("Daniel Anderson", "daniel@example.com", user_password, "+49 221 777777", "1993-09-14", "Germany", None, 0),
        ("Olivia Martinez", "olivia@example.com", user_password, "+49 351 999999", "1996-12-01", "Germany", None, 0)
    ]

    db.executemany("""
        INSERT INTO users (
            full_name,
            email,
            password,
            phone,
            date_of_birth,
            country,
            avatar,
            is_admin
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, users)

    db.commit()

    print("Users inserted.")

    john_id = db.execute("SELECT id FROM users WHERE email = ?", ("john@example.com",)).fetchone()["id"]
    emma_id = db.execute("SELECT id FROM users WHERE email = ?", ("emma@example.com",)).fetchone()["id"]
    michael_id = db.execute("SELECT id FROM users WHERE email = ?", ("michael@example.com",)).fetchone()["id"]
    sophia_id = db.execute("SELECT id FROM users WHERE email = ?", ("sophia@example.com",)).fetchone()["id"]

    addresses = [
        (john_id, "Home Address", "John Smith", "Musterstraße 12", "Rostock", "18055", "Germany", "+49 381 000 000", 1),
        (john_id, "Billing Address", "John Smith", "Lange Straße 24", "Rostock", "18055", "Germany", "+49 381 111 222", 0),
        (emma_id, "Home Address", "Emma Johnson", "Parkstraße 8", "Hamburg", "20095", "Germany", "+49 40 123456", 1),
        (michael_id, "Office Address", "Michael Brown", "Hauptstraße 45", "Berlin", "10115", "Germany", "+49 30 987654", 1)
    ]

    db.executemany("""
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
    """, addresses)

    db.commit()

    print("User addresses inserted.")

    settings = [
        ("store_name", "Tech Store"),
        ("support_email", "support@techstore.com"),
        ("phone_number", "+49 123 456789"),
        ("currency", "EUR"),
        ("store_status", "Live"),
        ("timezone", "Europe/Berlin"),
        ("store_address", "Rostock, Germany"),
        ("coming_soon_mode", "0"),
        ("maintenance_mode", "0")
    ]

    db.executemany("""
        INSERT INTO settings (setting_key, setting_value)
        VALUES (?, ?)
    """, settings)

    db.commit()

    print("Settings inserted.")

    categories = [
        ("Gaming Laptops", "gaming-laptops", "High performance gaming laptops", 1),
        ("Graphics Cards", "graphics-cards", "Modern GPUs for gaming and rendering", 1),
        ("Processors", "processors", "Latest desktop CPUs", 1),
        ("Monitors", "monitors", "4K and gaming monitors", 1)
    ]

    db.executemany("""
        INSERT INTO categories (name, slug, description, is_active)
        VALUES (?, ?, ?, ?)
    """, categories)

    db.commit()

    print("Categories inserted.")

    gaming_laptops_id = db.execute("SELECT id FROM categories WHERE slug = ?",("gaming-laptops",)).fetchone()["id"]
    graphics_cards_id = db.execute("SELECT id FROM categories WHERE slug = ?",("graphics-cards",)).fetchone()["id"]
    processors_id = db.execute("SELECT id FROM categories WHERE slug = ?",("processors",)).fetchone()["id"]
    monitors_id = db.execute("SELECT id FROM categories WHERE slug = ?",("monitors",)).fetchone()["id"]

    products = [
        (gaming_laptops_id,"ASUS ROG Strix G16","asus-rog-strix-g16","Powerful gaming laptop with RTX graphics",1899.99,12,"products/asus-g16.jpg",1),

        (gaming_laptops_id,"MSI Raider GE78","msi-raider-ge78","Premium gaming notebook for enthusiasts",2499.99,5,"products/msi-raider.jpg",1),

        (gaming_laptops_id,"Lenovo Legion Pro 7","lenovo-legion-pro-7","High performance gaming laptop with advanced cooling",2199.99,7,"products/legion-pro7.jpg",1),

        (gaming_laptops_id,"Alienware M18","alienware-m18","Large screen gaming beast with premium build",2899.99,3,"products/alienware-m18.jpg",1),

        (gaming_laptops_id,"Razer Blade 16","razer-blade-16","Slim premium gaming laptop with QHD display",2699.99,6,"products/razer-blade16.jpg",1),

        (gaming_laptops_id,"Acer Predator Helios Neo","acer-predator-helios-neo","Affordable gaming laptop with RTX support",1599.99,10,"products/predator-neo.jpg",1),

        (gaming_laptops_id,"HP Omen 17","hp-omen-17","Gaming laptop with fast refresh rate display",1999.99,8,"products/hp-omen17.jpg",1),

        (gaming_laptops_id,"Gigabyte Aorus 15","gigabyte-aorus-15","Compact gaming laptop for esports players",1799.99,9,"products/aorus15.jpg",1),

        (graphics_cards_id,"NVIDIA RTX 4080","nvidia-rtx-4080","High-end GPU for gaming and AI",1399.99,8,"products/rtx4080.jpg",1),

        (graphics_cards_id,"AMD Radeon RX 7900 XTX","amd-rx-7900-xtx","AMD flagship graphics card",1199.99,6,"products/rx7900.jpg",1),

        (graphics_cards_id,"NVIDIA RTX 4090","nvidia-rtx-4090","Ultimate 4K gaming graphics card",2199.99,2,"products/rtx4090.jpg",1),

        (graphics_cards_id,"RTX 4070 Ti Super","rtx-4070-ti-super","Excellent GPU for high FPS gaming",999.99,11,"products/4070ti-super.jpg",1),

        (graphics_cards_id,"AMD RX 7800 XT","amd-rx-7800-xt","Mid-range AMD GPU with strong performance",699.99,13,"products/rx7800xt.jpg",1),

        (graphics_cards_id,"Intel Arc A770","intel-arc-a770","Intel gaming graphics card with AV1 support",449.99,14,"products/arc-a770.jpg",1),

        (graphics_cards_id,"RTX 4060","rtx-4060","Budget friendly RTX graphics card",399.99,18,"products/rtx4060.jpg",1),

        (graphics_cards_id,"RTX 4070","rtx-4070","Efficient gaming GPU with DLSS support",749.99,10,"products/rtx4070.jpg",1),

        (processors_id,"Intel Core i9-14900K","intel-core-i9-14900k","High performance Intel processor",699.99,15,"products/i9.jpg",1),

        (processors_id,"AMD Ryzen 9 9950X","amd-ryzen-9-9950x","Latest Ryzen processor for creators",749.99,9,"products/ryzen9.jpg",1),

        (processors_id,"Intel Core i7-14700K","intel-core-i7-14700k","Balanced gaming and productivity CPU",499.99,17,"products/i7.jpg",1),

        (processors_id,"AMD Ryzen 7 9800X3D","amd-ryzen-7-9800x3d","Gaming focused Ryzen processor",599.99,12,"products/9800x3d.jpg",1),

        (processors_id,"Intel Core i5-14600K","intel-core-i5-14600k","Affordable Intel CPU for gamers",349.99,21,"products/i5.jpg",1),

        (processors_id,"AMD Ryzen 5 9600X","amd-ryzen-5-9600x","Efficient Ryzen processor for gaming",329.99,16,"products/9600x.jpg",1),

        (processors_id,"Intel Xeon W5","intel-xeon-w5","Workstation processor for heavy workloads",1299.99,4,"products/xeonw5.jpg",1),

        (monitors_id,"Samsung Odyssey G8","samsung-odyssey-g8","Ultra wide OLED gaming monitor",999.99,4,"products/g8.jpg",1),

        (monitors_id,"LG UltraGear 27","lg-ultragear-27","Fast IPS gaming monitor",499.99,11,"products/lg-ultragear.jpg",1),

        (monitors_id,"ASUS TUF VG27AQ","asus-tuf-vg27aq","1440p gaming monitor with 165Hz refresh rate",429.99,14,"products/vg27aq.jpg",1),

        (monitors_id,"Dell Alienware AW3423DW","dell-alienware-aw3423dw","Curved QD-OLED ultrawide monitor",1299.99,5,"products/aw3423dw.jpg",1),

        (monitors_id,"Gigabyte M32U","gigabyte-m32u","4K gaming monitor with HDMI 2.1",799.99,7,"products/m32u.jpg",1),

        (monitors_id,"MSI MPG 321URX","msi-mpg-321urx","Premium OLED gaming monitor",1199.99,6,"products/321urx.jpg",1),

        (monitors_id,"AOC 24G2","aoc-24g2","Budget esports gaming monitor",229.99,20,"products/24g2.jpg",1)
    ]


    db.executemany("""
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
    """, products)

    db.commit()

    print("30 products inserted.")

    print("Products inserted.")

    orders = [
        (john_id, "paid", "stripe", 3299.98),
        (emma_id, "pending", "paypal", 849.00),
        (michael_id, "shipped", "bank", 2199.99),
        (sophia_id, "canceled", "paypal", 299.99)
    ]

    db.executemany("""
        INSERT INTO orders (
            user_id,
            status,
            payment_method,
            total_amount
        )
        VALUES (?, ?, ?, ?)
    """, orders)

    db.commit()

    print("Orders inserted.")

    asus_id = db.execute("SELECT id FROM products WHERE slug = ?", ("asus-rog-strix-g16",)).fetchone()["id"]
    msi_id = db.execute("SELECT id FROM products WHERE slug = ?", ("msi-raider-ge78",)).fetchone()["id"]
    rtx_id = db.execute("SELECT id FROM products WHERE slug = ?", ("nvidia-rtx-4080",)).fetchone()["id"]
    ryzen_id = db.execute("SELECT id FROM products WHERE slug = ?", ("amd-ryzen-9-9950x",)).fetchone()["id"]
    monitor_id = db.execute("SELECT id FROM products WHERE slug = ?", ("lg-ultragear-27",)).fetchone()["id"]

    order_items = [
        (1, asus_id, 1, 1899.99, 1899.99),
        (1, rtx_id, 1, 1399.99, 1399.99),
        (2, ryzen_id, 1, 749.99, 749.99),
        (2, monitor_id, 1, 99.01, 99.01),
        (3, msi_id, 1, 2199.99, 2199.99),
        (4, monitor_id, 1, 299.99, 299.99)
    ]

    db.executemany("""
        INSERT INTO order_items (
            order_id,
            product_id,
            quantity,
            unit_price,
            line_total
        )
        VALUES (?, ?, ?, ?, ?)
    """, order_items)

    db.commit()

    print("Order items inserted.")

    comments = [
        (john_id, asus_id, None, "Great laptop. The performance is amazing.", 1),
        (emma_id, rtx_id, None, "Is this graphics card still available?", 0),
        (michael_id, monitor_id, None, "Good monitor for gaming.", 1)
    ]

    db.executemany("""
        INSERT INTO comments (
            user_id,
            product_id,
            parent_id,
            content,
            is_approved
        )
        VALUES (?, ?, ?, ?, ?)
    """, comments)

    db.commit()

    print("Comments inserted.")

    tickets = [
        (john_id, "Order delivery question", "Shipping", "When will my order be shipped?", "open"),
        (emma_id, "Payment problem", "Payments", "My PayPal payment is still pending.", "answered"),
        (michael_id, "Refund request", "Orders", "I want to request a refund.", "closed")
    ]

    db.executemany("""
        INSERT INTO tickets (
            user_id,
            subject,
            department,
            message,
            status
        )
        VALUES (?, ?, ?, ?, ?)
    """, tickets)

    db.commit()

    print("Tickets inserted.")

    ticket_replies = [
        (1, 1, "Your order will be shipped soon."),
        (2, 1, "We are checking your payment status."),
        (3, 1, "Your refund request has been reviewed.")
    ]

    db.executemany("""
        INSERT INTO ticket_replies (
            ticket_id,
            user_id,
            message
        )
        VALUES (?, ?, ?)
    """, ticket_replies)

    db.commit()

    print("Ticket replies inserted.")

    sliders = [
        ("Powerful Performance. Unmatched Quality.", "Discover the latest computers and components built for performance and reliability.", "Shop Now", "/products", "images/hero-gaming-setup.png", 1, 10),
        ("Next-Gen Gaming Desktops & Laptops", "Experience extreme frame rates and raw performance with custom setups and premium laptops.", "Explore Shop", "/products", "images/hero-computer.avif", 1, 20),
        ("Elite Level NVIDIA & ASUS Upgrades", "Upgrade your rig with high-performance graphics cards, CPU coolers, and fast storage.", "Buy Now", "/products", "images/asus-rog.avif", 1, 30)
    ]

    db.executemany("""
        INSERT INTO sliders (
            title,
            subtitle,
            button_text,
            button_link,
            image,
            status,
            sort_order
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, sliders)

    db.commit()

    print("Sliders inserted.")

    print("Database seeding completed.")