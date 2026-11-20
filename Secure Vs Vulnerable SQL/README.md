# 🛍️ Golimar Store

<p align="center">
  <strong>Modern Full-Stack E-Commerce Platform</strong>
</p>

<p align="center">
  Built with React, Vite, Flask, SQLite, and Docker
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB" />
  <img src="https://img.shields.io/badge/Vite-Build_Tool-646CFF" />
  <img src="https://img.shields.io/badge/Flask-Backend-000000" />
  <img src="https://img.shields.io/badge/SQLite-Database-003B57" />
  <img src="https://img.shields.io/badge/Docker-Containerized-2496ED" />
  <img src="https://img.shields.io/badge/PWA-Supported-5A0FC8" />
</p>

---

## 📖 Overview

Golimar Store is a modern full-stack e-commerce application developed as a portfolio and educational project.

The platform combines a React/Vite frontend with a Flask backend and SQLite database, providing a realistic online shopping experience while maintaining a clean and scalable architecture.

The project includes customer-facing pages, authentication workflows, user dashboards, administration panels, REST API endpoints, and Progressive Web App (PWA) support.

---

## ✨ Key Features

### 🛒 Store Features

* Product Catalog
* Product Details Pages
* Category Browsing
* Product Search
* Shopping Cart
* Wishlist System
* Checkout Workflow
* Responsive Design

### 👤 User Features

* User Registration
* Login & Logout
* Password Reset
* User Dashboard
* Profile Management
* Order History

### ⚙️ Administration

* Product Management
* Category Management
* User Management
* Order Management
* Ticket Management
* Slider Management
* Store Settings

### 📱 Progressive Web App

* Web Manifest
* Service Worker
* Offline Support
* Mobile-Friendly Experience

---

## 🏗️ System Architecture

```text
┌────────────────────┐
│    React + Vite    │
│      Frontend      │
└─────────┬──────────┘
          │ REST API
          ▼
┌────────────────────┐
│       Flask        │
│      Backend       │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│      SQLite        │
│      Database      │
└────────────────────┘
```

---

## 🛠️ Technology Stack

| Layer      | Technologies              |
| ---------- | ------------------------- |
| Frontend   | React, Vite, React Router |
| Backend    | Python, Flask             |
| Database   | SQLite                    |
| Styling    | CSS                       |
| Deployment | Docker, Docker Compose    |
| PWA        | Service Worker, Manifest  |

---

## 📂 Project Structure

```text
Golimar_Store/
│
├── app/
│   ├── controllers/
│   ├── models/
│   ├── services/
│   ├── templates/
│   └── static/
│
├── database/
│   ├── schema.sql
│   └── seed.py
│
├── public/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── routes/
│   └── assets/
│
├── Dockerfile
├── docker-compose.yml
├── package.json
├── requirements.txt
├── run.py
└── vite.config.js
```

---

## 🚀 Local Development

### Install Frontend Dependencies

```bash
npm install
```

### Build Frontend

```bash
npm run build
```

### Create Virtual Environment

```bash
python -m venv .venv
```

### Activate Environment

```bash
# Windows
.venv\Scripts\activate

# Linux / macOS
source .venv/bin/activate
```

### Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### Start Application

```bash
python run.py
```

Application URL:

```text
http://127.0.0.1:2000
```

---

## 🐳 Docker Deployment

Run the entire application stack:

```bash
docker compose up --build
```

Then open:

```text
http://127.0.0.1:2000
```

---

## 📱 Frontend Development Mode

For frontend-only development:

```bash
npm run dev
```

---

## 🎯 Project Goals

* Demonstrate full-stack web development
* Practice React and Flask integration
* Build scalable REST APIs
* Implement modern e-commerce workflows
* Provide a realistic portfolio project
* Support cybersecurity learning scenarios

---

## 🖼️ Screenshots

### Homepage

<p align="center">
  <img src="screenshots/index.jpg" width="100%">
</p>

### Products

<p align="center">
  <img src="screenshots/products.jpg" width="100%">
</p>

### Product Details

<p align="center">
  <img src="screenshots/product-detail.jpg" width="100%">
</p>

### Shopping Cart

<p align="center">
  <img src="screenshots/cart.jpg" width="100%">
</p>

### User Dashboard

<p align="center">
  <img src="screenshots/dashboard.jpg" width="100%">
</p>

### Admin Panel

<p align="center">
  <img src="screenshots/admin.jpg" width="100%">
</p>

---

## 👨‍💻 Author

**Elshan Tahermanesh**

* Network Engineer
* M.Sc. Computer Science
* University of Rostock

GitHub:
https://github.com/elshan-tahermanesh

---

## ⚠️ Disclaimer

This project is intended for educational purposes, portfolio presentation, and controlled demonstrations.

Please do not use any included examples or code against systems you do not own or have explicit permission to test.

---

## ⭐ Support

If you find this project useful, consider giving it a star.

⭐ Star the repository to support future development.
