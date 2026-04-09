# IRIS — Disaster Response & Coordination Management System (DRCMS)

**Course:** BCSE301P — Software Engineering Lab  
**Faculty:** Prof. Alok Chauhan | Slot: L25+L26  
**Student:** Preksha Chawla | **Reg. No:** 23BCE5030  
**Class Number:** CH2025260502063

---

## Project Overview

IRIS (Incident Response & Information System) is a web-based, role-driven disaster management platform designed to improve disaster preparedness, reporting, response coordination, and relief management across Sri Lanka.

The system integrates real-time incident reporting, GIS-based map visualization, communication channels, and role-based access control (RBAC) to support proactive and efficient disaster management.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | **Next.js 14** (App Router) |
| Language | **TypeScript** |
| Styling | **Tailwind CSS** + Custom CSS Variables |
| Testing | **Jest** + React Testing Library |
| Version Control | **Git / GitHub** |
| Design Tool | **Figma** |
| Architecture Diagram | **Draw.io** |
| Database (planned) | **MongoDB** |
| Backend (planned) | **Node.js / Express REST API** |

---

## Features

### Implemented (Frontend)
- **Home Page** — Hero section, live stats, active alerts, news feed, CTA
- **News & Alerts** — Searchable disaster news by location and type
- **Interactive Map** — Sri Lanka incident map with severity-coded pins and sidebar
- **Contact Page** — Emergency contacts + contact form
- **Sign In** — Authenticated login with validation
- **Register** — 3-step registration with role selection (Citizen / Responder / Authority)
- **Citizen Dashboard** — Stats, active incidents, quick actions
- **Incident Report Form** — 3-step guided incident reporting
- **Profile Page** — View/edit profile, my reports, change password
- **Admin Dashboard** — Incident management, user management, district overview

### System Architecture
- Role-Based Access Control (RBAC): Citizen, Authority, Emergency Responder, Administrator
- Modular service architecture: Auth, Incident Management, Notification, GIS Map, Prediction Engine
- MongoDB as centralized data store

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/prekscript/Disaster-Response-and-Coordination-Management-System-DRCMS-

# Navigate to frontend
cd iris-dms

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage report
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Test Coverage
The test suite covers:
- **Unit Tests** — Data integrity, business logic, form validation, severity mapping
- **Integration Tests** — Filter pipeline, user flow simulation, search functionality
- **Regression Tests** — Data immutability, coordinate conversion, field validation

---

## Project Structure

```
iris-dms/
├── app/
│   ├── page.tsx              # Home page
│   ├── layout.tsx            # Root layout
│   ├── globals.css           # Design system & CSS variables
│   ├── news/page.tsx         # News & alerts
│   ├── map/page.tsx          # Interactive disaster map
│   ├── contact/page.tsx      # Contact & emergency info
│   ├── signin/page.tsx       # Authentication
│   ├── register/page.tsx     # User registration
│   ├── profile/page.tsx      # User profile
│   └── dashboard/
│       ├── page.tsx          # Citizen dashboard
│       ├── report/page.tsx   # Incident report form
│       └── admin/page.tsx    # Admin control center
├── components/
│   ├── Navbar.tsx            # Navigation bar
│   └── Footer.tsx            # Footer
├── lib/
│   └── data.ts               # Mock data & TypeScript types
├── __tests__/
│   ├── unit.test.ts          # Unit tests
│   └── integration.test.ts   # Integration & regression tests
├── package.json
├── next.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## Design

- **Figma Design:** [View Mockups](https://figma.com)
- **Architecture Diagram (Draw.io):** [View Diagram](https://drive.google.com/file/d/1_jxDQg73AvpvHWrtw8LikgFh60MKuqa/view?usp=sharing)
- **GitHub Repository:** [prekscript/Disaster-Response-and-Coordination-Management-System-DRCMS-](https://github.com/prekscript/Disaster-Response-and-Coordination-Management-System-DRCMS-)

---

## Design Principles Applied

1. **Abstraction** — Users interact with simple UI (Report Disaster, View Map); internal validation, storage, alert generation are hidden
2. **Modularity** — Separate modules: User Management, Disaster Reporting, Notification, Resource Management, Admin Control
3. **High Cohesion** — Each module handles only its own domain (Notification module only sends alerts)
4. **Low Coupling** — Modules communicate via defined interfaces; changes in one don't break others
5. **Role-Based Access Control** — 4 user roles with distinct permissions and views

---

## Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `--iris-green` | `#4a7c59` | Primary brand, CTAs |
| `--iris-orange` | `#c0392b` | Critical alerts, danger |
| `--iris-amber` | `#e67e22` | Warnings |
| `--iris-dark` | `#111827` | Body text |
| `--iris-light` | `#f9f7f4` | Page background |

---

*© 2024 IRIS — Disaster Response & Coordination Management System. VIT University.*
