# IRIS Backend API

**Course:** BCSE301P — Software Engineering Lab  
**Student:** Preksha Chawla · 23BCE5030  
**Stack:** Node.js · Express · MongoDB · JWT

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# 3. Seed the database with sample data
npm run seed

# 4. Start development server
npm run dev

# 5. Run tests
npm test
```

Server runs at: `http://localhost:5000`

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/iris_dms` |
| `JWT_SECRET` | Secret for signing JWTs | `iris_secret` |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `PORT` | Server port | `5000` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:3000` |

---

## API Endpoints

### Auth — `/api/auth`

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/register` | Public | Register new user |
| POST | `/login` | Public | Login, returns JWT |
| GET | `/me` | Private | Get current user profile |
| PUT | `/update-profile` | Private | Update profile fields |
| PUT | `/change-password` | Private | Change password |

#### Register Request Body
```json
{
  "fullName": "Arjun Sharma",
  "email": "arjun@gmail.com",
  "password": "password123",
  "mobile": "9876543210",
  "role": "citizen",
  "city": "Mumbai",
  "district": "Mumbai Suburban",
  "state": "Maharashtra",
  "pincode": "400001",
  "nic": "ABCDE1234F"
}
```

#### Login Response
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "...", "fullName": "Arjun Sharma", "role": "citizen",
    "city": "Mumbai", "state": "Maharashtra", ...
  }
}
```

---

### Incidents — `/api/incidents`

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | `/` | Public | List incidents (filterable) |
| GET | `/stats` | Public | Dashboard statistics |
| GET | `/:id` | Public | Single incident |
| POST | `/` | Citizen+ | Report new incident |
| PUT | `/:id` | Authority/Admin | Update incident |
| POST | `/:id/assign` | Authority/Admin | Assign responders |
| DELETE | `/:id` | Admin | Delete incident |

#### Query Filters (GET /)
```
?state=Maharashtra
?type=Flood
?severity=critical
?status=responding
?search=mumbai
?page=1&limit=20
```

#### Report Incident Body
```json
{
  "title": "Flooding near Kurla station",
  "type": "Flood",
  "severity": "critical",
  "description": "Water has risen 3 feet in residential areas near the station...",
  "location": "Kurla, Mumbai",
  "district": "Mumbai Suburban",
  "state": "Maharashtra",
  "lat": 19.0760,
  "lng": 72.8777,
  "affectedCount": 500,
  "needsDonation": true,
  "donationTarget": 100000
}
```

---

### Contributions — `/api/contributions`

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/` | Public/Auth | Submit contribution |
| GET | `/my` | Private | My contributions |
| GET | `/incident/:id` | Public | Contributions for incident |
| GET | `/` | Authority/Admin | All contributions |
| PUT | `/:id/verify` | Authority/Admin | Verify contribution |

#### Donation Body
```json
{
  "type": "donation",
  "incidentId": "64f1a2b3c4d5e6f7a8b9c0d1",
  "amount": 1000,
  "paymentMethod": "upi",
  "transactionId": "TXN123456",
  "guestName": "Arjun Sharma",
  "guestMobile": "9876543210"
}
```

#### Volunteer Body
```json
{
  "type": "volunteer",
  "incidentId": "...",
  "skills": ["First Aid", "Search & Rescue"],
  "availability": "Immediate (within 24h)",
  "guestName": "Priya Nair",
  "guestMobile": "9876543211"
}
```

#### Blood Donation Body
```json
{
  "type": "blood",
  "bloodGroup": "O+",
  "bloodCity": "Mumbai",
  "guestName": "Ravi Kumar",
  "guestMobile": "9876543212"
}
```

---

### News — `/api/news`

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | `/` | Public | List news (filterable) |
| GET | `/:id` | Public | Single news item |
| POST | `/` | Authority/Admin | Publish news |
| PUT | `/:id` | Authority/Admin | Update news |
| DELETE | `/:id` | Admin | Delete news |

---

### Users — `/api/users`

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | `/` | Authority/Admin | List all users |
| GET | `/responders` | Authority/Admin | Available responders |
| GET | `/stats/summary` | Authority/Admin | User statistics |
| GET | `/:id` | Private | User profile |
| PUT | `/:id/status` | Admin | Suspend/activate |
| PUT | `/:id/role` | Admin | Change role |

---

### Notifications — `/api/notifications`

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | `/` | Private | My notifications |
| PUT | `/:id/read` | Private | Mark one as read |
| PUT | `/read-all` | Private | Mark all as read |

---

## Authentication

All protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <token>
```

---

## Role Permissions

| Feature | Citizen | Responder | Authority | Admin |
|---------|---------|-----------|-----------|-------|
| View incidents | ✅ | ✅ | ✅ | ✅ |
| Report incident | ✅ | ✅ | ✅ | ✅ |
| Verify incident | ❌ | ❌ | ✅ | ✅ |
| Assign responders | ❌ | ❌ | ✅ | ✅ |
| Update status | ❌ | ✅ | ✅ | ✅ |
| Publish news | ❌ | ❌ | ✅ | ✅ |
| Manage users | ❌ | ❌ | View | ✅ |
| Delete anything | ❌ | ❌ | ❌ | ✅ |

---

## Connecting Frontend to Backend

Update `iris-dms/lib/api.ts` (create this file):

```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export const api = {
  // Auth
  register: (data) => fetch(`${API_BASE}/auth/register`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) }).then(r => r.json()),
  login: (data) => fetch(`${API_BASE}/auth/login`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) }).then(r => r.json()),
  
  // Incidents
  getIncidents: (params = '') => fetch(`${API_BASE}/incidents${params}`).then(r => r.json()),
  reportIncident: (data, token) => fetch(`${API_BASE}/incidents`, { method: 'POST', headers: {'Content-Type':'application/json','Authorization':`Bearer ${token}`}, body: JSON.stringify(data) }).then(r => r.json()),
  
  // Contributions
  contribute: (data, token) => fetch(`${API_BASE}/contributions`, { method: 'POST', headers: {'Content-Type':'application/json', ...(token && {'Authorization':`Bearer ${token}`})}, body: JSON.stringify(data) }).then(r => r.json()),
}
```

Then in `.env.local` in the frontend:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## Demo Credentials (after `npm run seed`)

| Role | Email | Password |
|------|-------|----------|
| Citizen | arjun@gmail.com | password123 |
| Authority | priya.ias@gov.in | password123 |
| Responder | ravi.ndrf@gov.in | password123 |
| Admin | admin@iris.gov.in | admin1234 |

---

## Project Structure

```
iris-backend/
├── src/
│   ├── server.js              # Express app + middleware setup
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── seed.js            # Database seeder
│   ├── models/
│   │   ├── User.js            # User schema (4 roles)
│   │   ├── Incident.js        # Incident schema
│   │   ├── Contribution.js    # All 5 contribution types
│   │   ├── News.js            # News/alerts schema
│   │   └── Notification.js    # Notifications schema
│   ├── routes/
│   │   ├── auth.js            # Register, login, profile
│   │   ├── incidents.js       # CRUD + assign + stats
│   │   ├── contributions.js   # All 5 contribution types
│   │   ├── news.js            # News CRUD
│   │   ├── users.js           # User management
│   │   └── notifications.js   # Notification management
│   └── middleware/
│       └── auth.js            # JWT verify + RBAC
├── __tests__/
│   └── api.test.js            # Integration tests
├── .env.example
├── jest.config.js
└── package.json
```
