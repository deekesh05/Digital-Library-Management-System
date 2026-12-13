# 📚 Digital Library Management System

A full-stack Digital Library Management System built using **Java, Spring Boot, React, and MySQL**. The application provides a centralized platform for managing books, users, reservations, borrowing activities, and library operations through dedicated Admin and Member dashboards.

## 🚀 Features

### 👨‍💼 Admin
- Admin authentication and secure login.
- Dashboard with library statistics.
- Add, update, delete, and manage books.
- Manage registered members.
- Monitor book borrowing activities.
- Manage reservations.
- View and manage contact messages.

### 👨‍🎓 Member
- Member registration and login.
- Browse and search available books.
- View book details.
- Reserve books.
- Track borrowing history.
- Access a personalized dashboard.

### 🔐 Security
- JWT-based authentication.
- Spring Security integration.
- Password encryption.
- Role-based access control.
- Protected API endpoints.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Backend | Java, Spring Boot |
| Frontend | React.js, Vite |
| Styling | CSS, Tailwind CSS |
| Database | MySQL |
| ORM | Spring Data JPA, Hibernate |
| Security | Spring Security, JWT |
| API | REST APIs |
| Build Tool | Maven |
| Version Control | Git, GitHub |

## 📂 Project Structure

```text
Digital-Library-Management-System/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
│
├── src/
│   ├── main/
│   │   ├── java/com/library/digitallibrary/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   ├── entity/
│   │   │   ├── enums/
│   │   │   ├── exception/
│   │   │   ├── repository/
│   │   │   └── service/
│   │   │
│   │   └── resources/
│   │       └── application.properties
│   │
│   └── test/
│
├── pom.xml
├── mvnw
├── mvnw.cmd
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/deekesh05/Digital-Library-Management-System.git
```

```bash
cd Digital-Library-Management-System
```

### 2. Backend Setup

Make sure you have the following installed:

- Java 17 or later
- MySQL Server
- Maven (optional, as Maven Wrapper is included)

Create the MySQL database:

```sql
CREATE DATABASE digital_library;
```

Configure the following environment variables before starting the backend:

| Variable | Description |
|---|---|
| `DB_USERNAME` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `JWT_SECRET` | Secure JWT signing secret |
| `ADMIN_NAME` | Initial admin name |
| `ADMIN_EMAIL` | Initial admin email |
| `ADMIN_PASSWORD` | Initial admin password |
| `ADMIN_PHONE` | Initial admin phone number |

The application uses environment variables to keep sensitive credentials outside the source code.

**Run the backend on Windows:**

```powershell
.\mvnw.cmd spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend URL (default Vite port):

```text
http://localhost:5173
```

## 🖥️ Application Screenshots

Screenshots will be added here.

| Homepage | Admin Dashboard |

| Add homepage screenshot | Add admin dashboard screenshot |

| Books Page | Member Dashboard |
|---|---|
| Add books screenshot | Add member dashboard screenshot |

## 🔮 Future Improvements

- Online payment integration.
- Email notifications for reservations and borrowing.
- Book availability notifications.
- Cloud deployment.
- Advanced analytics and reporting.

## 👨‍💻 Developer

**Deekesh Kumar Nirmalkar**

Java Backend Developer | Spring Boot | REST APIs | MySQL

- GitHub: [@deekesh05](https://github.com/deekesh05)
- Project Repository: [Digital Library Management System](https://github.com/deekesh05/Digital-Library-Management-System)

## 📄 License

This project is developed for educational and portfolio purposes.