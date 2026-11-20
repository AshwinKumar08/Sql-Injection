# Backend Developer 1 (Flask Structure)

# Project configuration file
# Database path and other settings will be defined here

import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

class Config:
    # Secret key for development only
    SECRET_KEY = "dev-secret-key"

    # SQLite database location
    DATABASE = os.path.join(BASE_DIR, "database", "sqli_demo.db")