LIBRAX PHP + MYSQL SETUP

1. Install XAMPP.
2. Start Apache and MySQL.
3. Copy this complete folder to:
   C:\xampp\htdocs\LibraX

4. Open:
   http://localhost/phpmyadmin

5. Click SQL and import:
   sql/librax.sql

6. Open:
   http://localhost/LibraX/

MAIN FRONTEND:
- index.php is an exact copy of your original index.html; it was NOT redesigned.
- style.css is your original file.
- script.js is your original file.

BACKEND:
- config/database.php
- config/session.php
- api/auth/*
- api/books/*
- api/library/*
- api/favorites/*
- api/wishlist/*
- api/profile/*
- api/dashboard/*

DEMO:
Email: demo@libra.tech
Password: demo123

IMPORTANT:
The supplied frontend currently uses its own localStorage/demo logic. The PHP APIs in this package are ready for MySQL persistence. To make every existing button use the database, the existing JavaScript event handlers must be switched from localStorage to these API endpoints. Your main HTML/UI is intentionally left unchanged as requested.
