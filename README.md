# Student Management System

A web-based **Student Management System** developed as part of a Software Engineering project. The system provides role-based functionality for **students, lecturers, and management**, allowing different users to access the features relevant to their roles.

The project demonstrates the practical application of software engineering concepts including requirements analysis, database design, authentication, role-based access control, and full-stack web development.

## Features

### Student

* Secure student login
* Access to a student dashboard
* Course registration
* View enrolled courses
* Student-level management
* Access restricted to the authenticated student's information

### Lecturer

* Secure lecturer login
* Lecturer-specific dashboard
* Access to functionality relevant to lecturers
* Role-based restriction from student and management functionality

### Management

* Secure management login
* Management dashboard
* Administrative functionality
* Management of relevant student and academic information

## Technologies Used

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS

### Backend

* Next.js server-side functionality
* TypeScript

### Database

* PostgreSQL
* SQL

### Development Tools

* Visual Studio Code
* Git
* GitHub
* pgAdmin

## System Architecture

The application follows a web-based architecture where users interact with the frontend, application logic processes requests, and persistent information is stored in a PostgreSQL database.

```text
User
  │
  ▼
Next.js / React Frontend
  │
  ▼
Application / Server Logic
  │
  ▼
PostgreSQL Database
```

Authentication and role-based authorization are used to determine which parts of the application each user can access.

## User Roles

The system supports three main user roles:

| Role       | Purpose                                            |
| ---------- | -------------------------------------------------- |
| Student    | Access student services and register for courses   |
| Lecturer   | Access lecturer-specific academic functionality    |
| Management | Access administrative and management functionality |

Role-based access control prevents users from accessing pages or functionality that do not belong to their assigned role.

## Database

The application uses PostgreSQL for persistent data storage.

The database design uses concepts such as:

* Primary keys
* Foreign keys
* Table relationships
* Student records
* Course records
* Enrollment records
* User roles

SQL scripts used to create, modify, and populate the database are included in the project.

## Course Registration

One of the major features of the system is student course registration.

A simplified flow is:

```text
Student logs in
      ↓
Student accesses course registration
      ↓
Available courses are displayed
      ↓
Student selects a course
      ↓
Registration request is processed
      ↓
Enrollment is stored in PostgreSQL
      ↓
Updated enrollment information is displayed
```

## Authentication and Authorization

The application implements authentication and role-based authorization.

After login, users are directed to functionality appropriate for their assigned role.

For example:

```text
Login
  │
  ├── Student ─────► Student Dashboard
  │
  ├── Lecturer ────► Lecturer Dashboard
  │
  └── Management ──► Management Dashboard
```

Protected routes help prevent users from accessing functionality intended for another role.

## Project Structure

The main web application is located inside the `web` directory.

```text
student_management_system_project1/
│
├── web/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   └── lib/
│   │
│   ├── middleware.ts
│   ├── tailwind.config.ts
│   └── tsconfig.json
│
├── SQL scripts
└── README.md
```

## Running the Project

### Prerequisites

Ensure the following are installed:

* Node.js
* npm
* PostgreSQL
* Git

### 1. Clone the repository

```bash
git clone <repository-url>
```

### 2. Navigate to the web application

```bash
cd student_management_system_project1/web
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure the database

Create the required PostgreSQL database and execute the SQL scripts included with the project.

Configure the application's database connection using the required environment variables.

> Do not commit passwords, database credentials, or `.env` files to GitHub.

### 5. Start the development server

```bash
npm run dev
```

Open the local development address displayed in the terminal, normally:

```text
http://localhost:3000
```

## Software Engineering Concepts Applied

This project applies several concepts studied in Software Engineering, including:

* Requirements analysis
* Functional and non-functional requirements
* System design
* Database design
* Separation of concerns
* Authentication
* Authorization
* Role-based access control
* Version control
* Incremental development
* Testing and debugging

## Future Improvements

Possible improvements include:

* Improved user interface and responsiveness
* More comprehensive automated testing
* Enhanced validation and error handling
* Password recovery
* Notifications
* Additional reporting functionality
* Improved deployment and production configuration

## Purpose

The project was developed to gain practical experience designing and implementing a full-stack software system while applying concepts learned in Software Engineering.

It also provided experience working with frontend development, backend logic, relational databases, authentication, authorization, and version control.

## Author

Maame Araba Grant-Aidoo
Computer Engineering Student
