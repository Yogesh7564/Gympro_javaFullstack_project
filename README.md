# Gym Membership Management System

A full-stack SaaS-style gym management application built with **Spring Boot**, **React.js**, **MySQL**, and **JWT Authentication**.

---

## Tech Stack

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Frontend     | React.js + Tailwind CSS + Recharts  |
| Backend      | Spring Boot 3.x + Spring Security   |
| Database     | MySQL 8.x                           |
| Auth         | JWT (JSON Web Tokens)               |
| ORM          | Spring Data JPA (Hibernate)         |
| Build Tool   | Maven                               |
| API Docs     | Swagger / OpenAPI 3                 |
| Containerize | Docker + Docker Compose             |

---

## Project Structure

```
gym-management/
├── backend/                    # Spring Boot application
│   ├── src/main/java/com/gym/
│   │   ├── config/             # Security, JWT, Swagger config
│   │   ├── controller/         # REST controllers
│   │   ├── dto/                # Data Transfer Objects
│   │   ├── entity/             # JPA entities
│   │   ├── exception/          # Global exception handling
│   │   ├── repository/         # Spring Data JPA repositories
│   │   ├── service/            # Business logic
│   │   └── util/               # Utility classes
│   ├── src/main/resources/
│   │   └── application.yml     # App configuration
│   └── pom.xml
├── frontend/                   # React.js application
│   ├── src/
│   │   ├── api/                # Axios API calls
│   │   ├── components/         # Reusable UI components
│   │   ├── context/            # Auth context
│   │   ├── hooks/              # Custom hooks
│   │   ├── pages/              # Page components
│   │   ├── utils/              # Helpers
│   │   └── App.jsx
│   ├── .env
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## Prerequisites

- Java 17+
- Node.js 18+
- MySQL 8.x
- Maven 3.8+
- Docker (optional)

---

## Database Setup

```sql
CREATE DATABASE gym_management;
CREATE USER 'gymuser'@'localhost' IDENTIFIED BY 'gympassword';
GRANT ALL PRIVILEGES ON gym_management.* TO 'gymuser'@'localhost';
FLUSH PRIVILEGES;
```

---

## Backend Setup

```bash
cd backend
# Update src/main/resources/application.yml with your DB credentials
mvn clean install
mvn spring-boot:run
```

Backend runs on: `http://localhost:8080`  
Swagger UI: `http://localhost:8080/swagger-ui.html`

---

## Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env if needed
npm run dev
```

Frontend runs on: `http://localhost:5173`

---

## Docker Setup (Optional)

```bash
docker-compose up --build
```

---

## Default Credentials (Sample Data)

| Role    | Email                  | Password   |
|---------|------------------------|------------|
| Admin   | admin@gym.com          | Admin@123  |
| Trainer | trainer@gym.com        | Trainer@123|
| Member  | member@gym.com         | Member@123 |

---

## API Endpoints Summary

| Module       | Base Path              |
|--------------|------------------------|
| Auth         | /api/auth              |
| Members      | /api/members           |
| Plans        | /api/plans             |
| Subscriptions| /api/subscriptions     |
| Payments     | /api/payments          |
| Attendance   | /api/attendance        |
| Dashboard    | /api/dashboard         |
| Users        | /api/users             |

---

## Features

- ✅ JWT Authentication with Role-based Access
- ✅ Member CRUD with profile photo upload
- ✅ Membership Plans (Monthly/Quarterly/Yearly)
- ✅ Subscription tracking with expiry countdown
- ✅ Payment recording and history
- ✅ Daily attendance check-in
- ✅ Admin/Trainer/Member dashboards
- ✅ Revenue analytics with charts
- ✅ Dark mode UI
- ✅ Export to PDF/Excel
- ✅ Email notifications
- ✅ Swagger API documentation
- ✅ Docker support
