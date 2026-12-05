# 🚗 FleetTrack — Full-Stack Fleet & Service Management System

*FleetTrack* is a full-stack microservices-based web application designed to streamline vehicle service catalog management, service slot bookings, and real-time job card status tracking. Built as a final-year B.Tech Computer Science & Engineering Capstone project.

---

## 🏗️ System Architecture

The application follows a decoupled microservices architecture with a dedicated React frontend and MySQL persistence:

| Component | Technology | Port | Description |
| :--- | :--- | :--- | :--- |
| *Frontend* | React (Vite) | 5173 | Role-based dashboard for users and service admins |
| *Catalog Service* | Spring Boot (Java) | 8081 | Manages service packages, pricing, and catalog items |
| *Booking Service* | Spring Boot (Java) | 8082 | Handles service bookings, job cards, and live status sync |
| *Database* | MySQL | 3306 | Centralized relational database (fleettrack_db) |

---

## ✨ Key Features

- *Role-Based Access:* Separate workflows for customers (browsing & booking services) and admins (managing packages & updating job statuses).
- *Service Catalog Management:* Create, view, update, and delete vehicle maintenance and fleet service packages.
- *Booking & Job Card Tracking:* Book service slots and track live status updates (e.g., Scheduled → In Progress → Completed) synced directly with MySQL.
- *Microservices Design:* Independent REST APIs for catalog and booking domains for clean separation of concerns.

---

## 🛠️ Tech Stack

- *Frontend:* React, Vite, JavaScript (ES6+), CSS
- *Backend:* Java, Spring Boot, Spring Data JPA, RESTful Web Services
- *Database:* MySQL 8.0+
- *Tools & Build:* Maven, Node.js (npm), Git & GitHub

---

## 🚀 Local Setup & Execution

### 1. Database Setup (MySQL)
1. Ensure MySQL Server is running on port 3306.
2. Create the database:
   ```sql
   CREATE DATABASE fleettrack_db;
