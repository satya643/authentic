# 🚀 Quick Start Guide

## Prerequisites

- Node.js 16+ 
- PostgreSQL 12+
- Git

## 5-Minute Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Database

**Option A: Using PostgreSQL CLI**
```bash
psql -U postgres
CREATE DATABASE investment_deals;
\q
```

**Option B: Using pgAdmin**
- Create a new database named `investment_deals`

### 3. Run Seed Script
```bash
npm run seed
```

This creates:
- 6 test users (3 investors, 2 corporates, 1 admin)
- 10 deals with varying parameters
- 5 sample investments
- Investor profiles with preferences

### 4. Start Server
```bash
npm run dev
```

Server runs on `http://localhost:5000`

---

## Test the API

### 1. Health Check
```bash
curl http://localhost:5000/health
```

### 2. Login as Investor
```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "investor1@example.com",
    "password": "password123"
  }'
```

Save the `accessToken` from response

### 3. Get Recommended Deals
```bash
curl http://localhost:5000/deals/recommended \
  -H "Authorization: Bearer <your-access-token>"
```

### 4. Invest in Deal
```bash
curl -X POST http://localhost:5000/investments/<deal-id>/invest \
  -H "Authorization: Bearer <your-access-token>" \
  -H "Content-Type: application/json" \
  -d '{"amount": 50000}'
```

---

## Import Postman Collection

1. Open Postman
2. Click "Import" → Choose `postman_collection.json`
3. Update `{{accessToken}}` variable after login
4. All endpoints ready to test!

---

## Key Endpoints Quick Reference

| Feature | Method | Endpoint |
|---------|--------|----------|
| Register | POST | `/auth/register` |
| Login | POST | `/auth/login` |
| List Deals | GET | `/deals` |
| Get Recommendations | GET | `/deals/recommended` |
| Create Deal | POST | `/deals` |
| Invest | POST | `/investments/{id}/invest` |
| Analytics | GET | `/analytics/deals/{id}` |

---

## Development Workflow

**Watch Mode:**
```bash
npm run dev
```

**Database Migrations** (if needed):
```bash
npm run migrate
npm run migrate:undo
```

**Reset Database:**
```bash
npm run seed
```

---

## Production Deployment

1. **Set environment:**
   ```bash
   NODE_ENV=production
   ```

2. **Update secrets in `.env`:**
   ```env
   JWT_ACCESS_SECRET=<generate-random-string>
   JWT_REFRESH_SECRET=<generate-random-string>
   DB_HOST=<production-host>
   ```

3. **Run:**
   ```bash
   npm start
   ```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `Cannot find module 'pg'` | Run `npm install` |
| `ECONNREFUSED` (DB) | Ensure PostgreSQL is running |
| `Port 5000 in use` | Change port: `PORT=5001 npm run dev` |
| Redis not found | Falls back to node-cache (automatic) |

---

## Architecture at a Glance

```
Request
  ↓
Middleware (Auth, Validation, Rate Limit)
  ↓
Route Handler
  ↓
Controller (Parse Request)
  ↓
Service (Business Logic)
  ↓
Repository (Database)
  ↓
Model (ORM)
  ↓
PostgreSQL
  ↓
Cache (Redis/Node-Cache)
```

---

## Test Accounts

```
Investor:  investor1@example.com / password123
Corporate: corporate1@example.com / password123
Admin:     admin@example.com / password123
```

---

## Next Steps

1. ✅ Start server: `npm run dev`
2. ✅ Test endpoints in Postman
3. ✅ Create your own deals as corporate
4. ✅ Invest in deals as investor
5. ✅ View analytics as admin

---

**Happy investing! 🎉**
