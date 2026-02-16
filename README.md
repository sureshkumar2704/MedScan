# MedScan — Intelligent Medication Management & Adherence Monitoring

> A full-stack mobile application for medication scheduling, reminders, inventory tracking, OCR-based prescription/medicine scanning, and care group-based adherence monitoring.

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [API Endpoints](#api-endpoints)
- [Current Status](#current-status)
- [Roadmap](#roadmap)
- [License](#license)

---

## Overview

MedScan helps patients and caregivers manage medication schedules, track adherence, and monitor inventory. Key differentiators:

- **OCR Scanning**: Scan prescriptions or medicine packaging/strips to extract medicine details and verify them against a curated database.
- **Care Groups**: Family members or caregivers can monitor adherence in real-time through shared activity feeds.
- **Smart Inventory**: Automatic stock tracking with low-stock alerts based on dosage frequency.
- **Database**: MongoDB for app data + activity/adherence logs.

---

## Architecture

```
┌────────────────────┐      ┌──────────────────────┐
│   React Native     │◄────►│   Spring Boot API    │
│   Mobile App       │ REST │   (Port 8080)        │
│   (Expo)           │      │                      │
└────────────────────┘      │  ┌──────┐ ┌───────┐  │
                            │      ┌───────────┐   │
                            │      │  MongoDB   │   │
                            │      │ App + Logs │   │
                            │      └───────────┘   │
                            └──────────┬───────────┘
                                       │ (Future)
                            ┌──────────▼───────────┐
                            │  Python ML Service   │
                            │  OCR / Text Extraction│
                            │  (Port 8000)         │
                            └──────────────────────┘
```

---

## Tech Stack

| Layer        | Technology                          |
|--------------|-------------------------------------|
| **Mobile**   | React Native (Expo), React Navigation |
| **Backend**  | Java 17, Spring Boot 3.x           |
| **Auth**     | JWT (jjwt), BCrypt, Spring Security |
| **Database** | MongoDB 7.x (Users, Medicines, Schedules, Groups, Logs) |
| **ML (Future)** | Python, FastAPI, Tesseract/PaddleOCR |
| **Notifications** | Expo Notifications (Local + Push) |

---

## Features

### ✅ Implemented
- **Authentication**: JWT login/register with phone number, token validation on app startup, auto-logout on expiry
- **Medicine Management**: Add medicines with typeahead search against seeded database (15 common medicines), name + description dropdown
- **Medication Scheduling**: Create daily schedules with multiple reminder times, dose amount/unit tracking
- **Adherence Logging**: Mark doses as Taken/Missed/Snoozed, stock auto-decrement on Taken
- **Dashboard**: Welcome screen with weekly adherence stats (score, taken, missed), today's schedule, low-stock alerts
- **OCR Scanning (Stub)**: Camera/Gallery image upload → backend returns verified DB matches (simulated extraction)
- **History Timeline**: WhatsApp-style date-grouped timeline with status filters (All/Taken/Missed/Snoozed)
- **Care Groups**: Create groups, list groups, view group details with member list and activity feed
- **Add Group Members**: Admin-only member addition with phone contact discovery
- **Local Notifications**: Daily medication reminders via Expo Notifications
- **Low-Stock Detection**: Dashboard alert card when any medicine stock < 10 units
- **OCR Self-Improvement Pipeline**: Background service processes user-verified corrections for future model training

---

## Project Structure

```
MedScan/
├── backend/                          # Spring Boot API
│   ├── src/main/java/com/medscan/backend/
│   │   ├── config/                   # WebSecurityConfig
│   │   ├── controller/               # 7 REST controllers
│   │   │   ├── AuthController.java
│   │   │   ├── AdherenceController.java
│   │   │   ├── GroupController.java
│   │   │   ├── MedicineController.java
│   │   │   ├── PrescriptionController.java
│   │   │   ├── ScheduleController.java
│   │   │   └── StatsController.java
│   │   ├── model/                    # MongoDB documents
│   │   ├── payload/                  # DTOs (SignupRequest, JwtResponse, etc.)
│   │   ├── repository/              # MongoDB repositories
│   │   ├── security/                # JWT filter, UserDetailsImpl
│   │   └── service/                 # 6 business services
│   └── src/main/resources/
│       └── application.properties
│
├── mobile-app/                       # React Native (Expo)
│   ├── App.js                        # Navigation stack
│   └── src/
│       ├── api/client.js             # Axios instance
│       ├── components/
│       │   └── MedicationItem.js     # Schedule card component
│       ├── context/
│       │   └── AuthContext.js        # JWT token management
│       ├── screens/                  # 9 screens
│       │   ├── LoginScreen.js
│       │   ├── RegisterScreen.js
│       │   ├── DashboardScreen.js
│       │   ├── AddMedicineScreen.js
│       │   ├── ScanPrescriptionScreen.js
│       │   ├── HistoryScreen.js
│       │   ├── GroupScreen.js
│       │   ├── AddGroupScreen.js
│       │   └── GroupDetailsScreen.js
│       └── services/
│           └── NotificationService.js
│
└── ml-service/                       # Python OCR (Future)
    ├── main.py
    └── requirements.txt
```

---

## Setup & Installation

### Prerequisites
- **Java 17+** and **Maven 3.8+**
- **Node.js 18+** and **npm**
- **MongoDB 7.x** running locally
- **Expo CLI**: `npm install -g expo-cli`
- Android device or emulator for testing

### Backend
```bash
cd backend

# Configure MongoDB in application.properties
# Default: MongoDB on localhost:27017

mvn clean install
mvn spring-boot:run
# Server starts on http://localhost:8080
# 15 medicines are auto-seeded on first startup
```

### Mobile App
```bash
cd mobile-app
npm install

# Update API URL in src/api/client.js
# Replace BASE_IP with your local IP for physical device testing

npx expo start
# Scan QR code with Expo Go app, or press 'a' for Android emulator
```

---

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/signup` | Register user | No |
| POST | `/api/auth/signin` | Login, returns JWT | No |
| GET  | `/api/auth/validate` | Check token validity | Yes |
| GET  | `/api/medicines/search?query=` | Typeahead medicine search | Yes |
| POST | `/api/medicines` | Add custom medicine | Yes |
| POST | `/api/schedules/user/{id}/medicine/{id}` | Create schedule | Yes |
| GET  | `/api/schedules/user/{id}` | Get user schedules | Yes |
| POST | `/api/adherence/log` | Log dose (Taken/Missed) | Yes |
| GET  | `/api/adherence/user/{id}` | Get adherence history | Yes |
| GET  | `/api/stats/user/{id}` | Weekly adherence stats | Yes |
| POST | `/api/prescriptions/scan` | OCR scan (stub) | Yes |
| POST | `/api/groups` | Create care group | Yes |
| POST | `/api/groups/{id}/add-member` | Admin adds member | Yes |
| GET  | `/api/groups/user/{id}` | Get user's groups | Yes |
| GET  | `/api/groups/{id}/activity` | Group activity feed | Yes |
| POST | `/api/groups/contacts/check` | Batch phone lookup | Yes |

---
