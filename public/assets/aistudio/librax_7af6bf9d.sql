CREATE DATABASE IF NOT EXISTS librax CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE librax;

CREATE TABLE IF NOT EXISTS users (
 id INT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(120) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE,
 phone VARCHAR(30) DEFAULT NULL,
 password VARCHAR(255) NOT NULL,
 role ENUM('admin','librarian','student') NOT NULL DEFAULT 'student',
 status ENUM('active','inactive') NOT NULL DEFAULT 'active',
 member_id VARCHAR(40) UNIQUE DEFAULT NULL,
 avatar TEXT DEFAULT NULL,
 otp_hash VARCHAR(255) DEFAULT NULL,
 otp_expires_at DATETIME DEFAULT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS books (
 id INT AUTO_INCREMENT PRIMARY KEY,
 title VARCHAR(255) NOT NULL,
 author VARCHAR(180) NOT NULL,
 category VARCHAR(100) DEFAULT NULL,
 description TEXT,
 rating DECIMAL(3,1) DEFAULT 0,
 pages INT DEFAULT 0,
 publication_year INT DEFAULT 0,
 language VARCHAR(50) DEFAULT 'English',
 total_copies INT NOT NULL DEFAULT 1,
 available_copies INT NOT NULL DEFAULT 1,
 cover_class VARCHAR(40) DEFAULT 'c1',
 cover_icon VARCHAR(80) DEFAULT 'fa-book',
 status ENUM('active','inactive') DEFAULT 'active',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS borrowings (
 id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL,
 book_id INT NOT NULL,
 issue_date DATE NOT NULL,
 due_date DATE NOT NULL,
 return_date DATE DEFAULT NULL,
 status ENUM('issued','returned','overdue') DEFAULT 'issued',
 fine_amount DECIMAL(10,2) DEFAULT 0,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
 FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS favorites (
 id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL,
 book_id INT NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_fav(user_id,book_id),
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
 FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS wishlist (
 id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL,
 book_id INT NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_wish(user_id,book_id),
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
 FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reading_history (
 id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL,
 book_id INT NOT NULL,
 minutes INT DEFAULT 0,
 read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
 FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
 id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL,
 title VARCHAR(150) NOT NULL,
 message TEXT NOT NULL,
 type VARCHAR(40) DEFAULT 'info',
 is_read TINYINT(1) DEFAULT 0,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_settings (
 id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL UNIQUE,
 dark_mode TINYINT(1) DEFAULT 0,
 email_notifications TINYINT(1) DEFAULT 1,
 push_notifications TINYINT(1) DEFAULT 1,
 font_size VARCHAR(20) DEFAULT 'medium',
 reader_theme VARCHAR(30) DEFAULT 'light',
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_books_category ON books(category);
CREATE INDEX idx_borrowings_user ON borrowings(user_id);
CREATE INDEX idx_borrowings_status ON borrowings(status);

-- Demo student: demo@libra.tech / demo123
INSERT INTO users (name,email,phone,password,role,status,member_id)
SELECT 'Demo User','demo@libra.tech','9876543210',
'$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC9jLh6mJ9hH4f5n8H9a',
'student','active','LMS-DEMO001'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email='demo@libra.tech');

INSERT INTO books (title,author,category,rating,pages,publication_year,language,total_copies,available_copies,cover_class,cover_icon,description)
SELECT 'The Great Gatsby','F. Scott Fitzgerald','Classic',4.5,180,1925,'English',5,5,'c1','fa-book-open','A classic American novel.'
WHERE NOT EXISTS (SELECT 1 FROM books WHERE title='The Great Gatsby');

INSERT INTO books (title,author,category,rating,pages,publication_year,language,total_copies,available_copies,cover_class,cover_icon,description)
SELECT '1984','George Orwell','Dystopian',4.7,328,1949,'English',5,5,'c3','fa-eye','A dystopian novel about surveillance and truth.'
WHERE NOT EXISTS (SELECT 1 FROM books WHERE title='1984');

INSERT INTO books (title,author,category,rating,pages,publication_year,language,total_copies,available_copies,cover_class,cover_icon,description)
SELECT 'The Hobbit','J.R.R. Tolkien','Fantasy',4.9,310,1937,'English',5,5,'c5','fa-dragon','Bilbo Baggins begins an extraordinary adventure.'
WHERE NOT EXISTS (SELECT 1 FROM books WHERE title='The Hobbit');
