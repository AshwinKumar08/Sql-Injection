PRAGMA foreign_keys = OFF;

-- =====================================================
-- DROP TABLES
-- =====================================================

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

-- =====================================================
-- USERS
-- =====================================================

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

-- =====================================================
-- USER ADDRESSES
-- =====================================================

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

    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE

);

-- =====================================================
-- SETTINGS
-- =====================================================

CREATE TABLE settings (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    setting_key TEXT NOT NULL UNIQUE,

    setting_value TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

-- =====================================================
-- CATEGORIES
-- =====================================================

CREATE TABLE categories (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    name TEXT NOT NULL,

    slug TEXT NOT NULL UNIQUE,

    description TEXT,

    is_active INTEGER DEFAULT 1,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

-- =====================================================
-- PRODUCTS
-- =====================================================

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

    FOREIGN KEY (category_id)
    REFERENCES categories(id)
    ON DELETE SET NULL

);

-- =====================================================
-- PRODUCT IMAGES
-- =====================================================

CREATE TABLE product_images (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    product_id INTEGER NOT NULL,

    image_url TEXT NOT NULL,

    sort_order INTEGER DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (product_id)
    REFERENCES products(id)
    ON DELETE CASCADE

);

-- =====================================================
-- ORDERS
-- =====================================================

CREATE TABLE orders (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    user_id INTEGER,

    status TEXT NOT NULL DEFAULT 'pending',

    payment_method TEXT NOT NULL DEFAULT 'stripe',

    total_amount REAL NOT NULL DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE

);

-- =====================================================
-- ORDER ITEMS
-- =====================================================

CREATE TABLE order_items (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    order_id INTEGER NOT NULL,

    product_id INTEGER,

    quantity INTEGER NOT NULL DEFAULT 1,

    unit_price REAL NOT NULL DEFAULT 0,

    line_total REAL NOT NULL DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (order_id)
    REFERENCES orders(id)
    ON DELETE CASCADE,

    FOREIGN KEY (product_id)
    REFERENCES products(id)
    ON DELETE SET NULL

);

-- =====================================================
-- COMMENTS
-- =====================================================

CREATE TABLE comments (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    user_id INTEGER,

    product_id INTEGER,

    parent_id INTEGER,

    content TEXT NOT NULL,

    is_approved INTEGER DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE,

    FOREIGN KEY (product_id)
    REFERENCES products(id)
    ON DELETE CASCADE,

    FOREIGN KEY (parent_id)
    REFERENCES comments(id)
    ON DELETE CASCADE

);

-- =====================================================
-- TICKETS
-- =====================================================

CREATE TABLE tickets (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    user_id INTEGER,

    subject TEXT NOT NULL,

    department TEXT NOT NULL DEFAULT 'Technical Support',

    message TEXT NOT NULL,

    status TEXT DEFAULT 'open',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE

);

-- =====================================================
-- TICKET REPLIES
-- =====================================================

CREATE TABLE ticket_replies (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    ticket_id INTEGER NOT NULL,

    user_id INTEGER,

    message TEXT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (ticket_id)
    REFERENCES tickets(id)
    ON DELETE CASCADE,

    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE

);

-- =====================================================
-- SLIDERS
-- =====================================================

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