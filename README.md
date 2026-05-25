# Machine Downtime Tracker & Alert System

Welcome to the **Machine Downtime Tracker**, a robust, full-stack web application tailored for modern manufacturing floors. This application enables operators, supervisors, and managers to systematically track machine statuses, log downtime events, investigate root causes, and automatically send real-time alerts when downtime thresholds are breached.

##  Key Features

*   **Role-Based Access Control (RBAC):** Secure login flows tailored specifically for Operators, Supervisors, and Managers.
*   **Real-time Machine Monitoring:** A beautiful, responsive dashboard showing which machines are running, down, or under maintenance.
*   **Rapid Incident Logging:** Quickly log mechanical, electrical, human error, or material issues from the factory floor.
*   **Automated Alert Engine:** Set dynamic thresholds per machine (e.g., "Send email if downtime > 2 hours/week"). The system evaluates these rules continuously.
*   **Rich Analytics:** Visualize downtime trends using Recharts (Bar, Pie, Line charts) and export reports to CSV.
*   **Automated Daily Summaries:** A background CRON scheduler that aggregates yesterday's downtime and automatically emails a summary report to all management staff at 8:00 AM.

---

##  Technology Stack

**Backend**
*   **Java 17+** (Compiled with Java 19)
*   **Spring Boot 3.5.x** (Web, Data JPA, Validation, Security, Mail)
*   **MySQL 8** (Relational Database)
*   **JJWT** (Stateless JWT Authentication)
*   **Maven** (Dependency Management)

**Frontend**
*   **React + Vite** (High-performance UI)
*   **Tailwind CSS v3** (Sleek, dark-mode glassmorphism aesthetics)
*   **Recharts** (Data Visualization)
*   **Axios** (API Requests with Interceptors)
*   **Lucide React** (Modern Iconography)

---

##  Getting Started

### 1. Database Setup
Ensure you have MySQL installed and running on your machine.
Create a new database called `downtime_db`:
```sql
CREATE DATABASE downtime_db;
```
*(Spring Boot's Hibernate will automatically generate all the necessary tables for you when the backend starts!)*

### 2. Start the Backend
Open a terminal in the root folder and navigate to the backend:
```bash
cd backend
.\mvnw.cmd spring-boot:run
```
The backend API will boot up on `http://localhost:8095`.

### 3. Start the Frontend
Open a **new** terminal in the root folder and navigate to the frontend:
```bash
cd frontend
npm install
npm run dev
```
The frontend UI will boot up on `http://localhost:5173`. Open this URL in your web browser!

---

##  User Roles

When you register a new account, you can select one of three roles:

1.  **Operator**: Can view the dashboard, log new downtime incidents, and mark open issues as resolved when a machine comes back online.
2.  **Supervisor**: Has all Operator permissions, plus the ability to generate analytical reports, view historical charts, and export data.
3.  **Manager**: Full administrative control. Can add/remove machines from the system, manually edit machine statuses, configure automated email alert thresholds, and view all system logs.

---

## 🤝 Contribution
Feel free to fork this project, submit pull requests, or open issues to suggest new features or bug fixes. Happy tracking!
