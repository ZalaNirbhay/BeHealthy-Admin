# BeHealthy Admin Dashboard

A modern, production-ready Admin Dashboard for the BeHealthy ecosystem built using React, Vite, Firebase, and Tailwind CSS.

The dashboard is designed to manage the complete BeHealthy platform including users, workouts, diet plans, analytics, notifications, reports, and application management through a secure and scalable admin interface.

---

# Features

## Admin Authentication

* Secure Firebase Authentication
* Role-Based Access Control (RBAC)
* Protected Routes
* Session Persistence
* Secure Logout

## Dashboard Management

* Modern analytics dashboard
* Real-time Firebase integration
* User management system
* Health data monitoring
* Workout & diet plan management
* Notifications management
* Feedback & reports management

## UI/UX

* Modern Glassmorphism Design
* Responsive Layout
* Dark/Light Theme
* Tailwind CSS Styling
* Smooth Animations
* Interactive Components
* Premium SaaS-inspired Interface

## Technical Features

* React + Vite Architecture
* Firebase Firestore Integration
* Firebase Storage Integration
* Modular Folder Structure
* Reusable Components
* Optimized Performance
* Real-time Data Updates

---

# Tech Stack

Frontend:

* React
* Vite
* Tailwind CSS
* React Router

Backend & Services:

* Firebase Authentication
* Firestore Database
* Firebase Storage

UI/UX:

* Glassmorphism Design System
* Responsive Dashboard Layout
* Modern SaaS-inspired Components

---

# Project Structure

```bash
src/
│
├── components/      # Reusable UI components
├── pages/           # Dashboard pages
├── layouts/         # Layout systems
├── routes/          # Protected routes
├── services/        # Firebase and API services
├── hooks/           # Custom React hooks
├── context/         # Global state/context
├── utils/           # Utility functions
├── assets/          # Images and static assets
├── styles/          # Global styles
└── firebase/        # Firebase configuration
```

---

# Environment Variables

Create a `.env` file in the root directory and configure your Firebase credentials.

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

---

# Getting Started

## Clone Repository

```bash
git clone <repository-url>
```

## Navigate to Project

```bash
cd behealthy-admin-dashboard
```

## Install Dependencies

```bash
npm install
```

## Start Development Server

```bash
npm run dev
```

## Build Production Version

```bash
npm run build
```

---

# Firebase Integration

This dashboard connects to the same Firebase backend used by the BeHealthy Flutter application.

Integrated Firebase services:

* Firebase Authentication
* Firestore Database
* Firebase Storage

---

# Design Philosophy

The dashboard follows a modern SaaS design language inspired by:

* Glassmorphism
* Vercel
* Stripe
* Firebase Console
* Modern AI dashboards
* Health-tech platforms

The goal is to provide:

* Premium UI/UX
* Smooth interactions
* Professional scalability
* Clean architecture

---

# Security

The project follows secure frontend practices including:

* Protected admin routes
* Role-based access control
* Secure Firebase access
* Environment variable protection
* Authentication validation

---

# Future Improvements

Planned enhancements:

* Advanced analytics
* AI-powered health insights
* Notification scheduling
* Multi-admin roles
* Activity logs
* Export reports
* Audit tracking
* Advanced filtering & search

---

# BeHealthy Ecosystem

This Admin Dashboard is part of the BeHealthy platform ecosystem:

* Flutter Mobile Application
* Firebase Backend
* React Admin Dashboard

Together they provide a complete health-tech management system.

---

# License

This project is developed for educational, portfolio, and scalable production-learning purposes.
