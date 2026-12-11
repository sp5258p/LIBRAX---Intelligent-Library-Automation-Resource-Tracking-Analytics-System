# 📚 LIBRAX – Intelligent Library Automation, Resource Tracking & Analytics System

**LIBRAX** is a web-based Library Management System designed to simplify and automate library operations. It provides a centralized platform to manage books, users, borrowing activities, book availability, and library resources.

The system aims to reduce manual paperwork, improve resource tracking, and provide an organized and efficient library management experience.

## 🚀 Key Features

- **User Authentication:** Secure user registration, login, and logout functionality.
- **Book Management:** Add, view, organize, and manage library books.
- **Resource Tracking:** Monitor book availability and library resources.
- **Borrowing Management:** Manage book issuing, returning, and borrowing records.
- **Favorites & Wishlist:** Save favorite books and maintain a personal reading wishlist.
- **Reading History:** Keep track of previously accessed or borrowed books.
- **Dashboard & Analytics:** View library statistics and important information.
- **User Profile:** Manage user information and account settings.
- **Notifications:** Display important updates and library-related notifications.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| PHP | Backend development |
| MongoDB | Database management |
| HTML5 | Web page structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Composer | PHP dependency management |
| XAMPP | Local development environment |
| MongoDB Atlas | Cloud database hosting |

## 💻 System Requirements

- Windows 10 / 11
- XAMPP with PHP 8.5
- Apache Web Server
- MongoDB Atlas account
- MongoDB PHP Extension compatible with PHP 8.5
- Composer
- Modern web browser

## 📂 Project Structure

```text
LibraX/
│
├── api/
│   ├── auth/
│   ├── books/
│   ├── library/
│   ├── favorites/
│   ├── wishlist/
│   └── profile/
│
├── config/
│   └── mongodb.php
│
├── vendor/
│
├── index.php
├── script.js
├── style.css
├── composer.json
├── composer.lock
└── README.md
```

*Note: The structure above is a representative overview. Update it to match the actual files in your repository.*

## ⚙️ Installation & Setup

Follow these steps to run LIBRAX on your local machine.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
```

### 2. Move the Project

Copy or move the project folder into:

```text
C:\xampp\htdocs\
```

### 3. Start XAMPP

1. Open XAMPP Control Panel.
2. Start Apache.
3. MySQL is not required when using MongoDB as the application database.

### 4. Configure MongoDB Atlas

1. Create a MongoDB Atlas account.
2. Create a database named `librax`.
3. Create a database user with appropriate access permissions.
4. Configure Network Access to allow your development machine.
5. Copy your MongoDB connection string.

### 5. Configure the MongoDB Connection

Set your MongoDB connection string as a Windows environment variable named:

```text
MONGODB_URI
```

Example format:

```text
mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/
```

Replace the example values with your actual MongoDB Atlas credentials.

**Security:** Never upload your real MongoDB connection string, password, or database credentials to GitHub.

### 6. Install PHP Dependencies

Open Command Prompt inside the project directory:

```bash
cd C:\xampp\htdocs\LibraX
```

Install the dependencies:

```bash
composer install
```

### 7. Run the Application

Open your browser and visit:

```text
http://localhost/LibraX/
```

## 🗄️ Database

LIBRAX uses MongoDB to store and manage application data.

The database is designed to organize information into collections such as:

- `users` – User accounts and authentication information.
- `books` – Book details and availability.
- `borrowings` – Book issuing and returning records.
- `favorites` – User-favorite books.
- `wishlist` – Books saved for future reading.
- `reading_history` – User reading activity.
- `notifications` – User notifications.
- `user_settings` – User preferences and settings.

Collections and fields may be adjusted as the application develops.

## 🔐 Security Considerations

- Keep database credentials private.
- Use environment variables for sensitive configuration.
- Validate and sanitize user input.
- Use secure password hashing.
- Protect authenticated API endpoints.
- Avoid uploading private configuration files to GitHub.
- Configure appropriate MongoDB database permissions.

## 🎯 Project Objectives

1. Automate common library management operations.
2. Simplify book and resource tracking.
3. Maintain organized user and borrowing records.
4. Improve access to library information.
5. Provide useful statistics and analytics.
6. Build a scalable and maintainable library management platform.

## 🔮 Future Enhancements

- Advanced library analytics and reporting.
- Book recommendations.
- Barcode or QR-code-based book tracking.
- Advanced search and filtering.
- Email notifications and reminders.
- Role-based access control for administrators and members.
- Improved responsive design.

## 👨‍💻 Developer

**Project Name:** LIBRAX  
**Project Title:** Intelligent Library Automation, Resource Tracking & Analytics System

## 📄 License

This project is available for educational and learning purposes. Add an appropriate open-source license if you intend to distribute it for reuse.

---

⭐ **If you find this project useful, consider giving the repository a star!**
