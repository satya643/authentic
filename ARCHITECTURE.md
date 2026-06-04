# System Architecture & Design Document

## Table of Contents
1. [System Overview](#system-overview)
2. [Technology Stack](#technology-stack)
3. [Data Flow](#data-flow)
4. [Database Architecture](#database-architecture)
5. [API Architecture](#api-architecture)
6. [Security Architecture](#security-architecture)
7. [Caching Strategy](#caching-strategy)
8. [Concurrency Control](#concurrency-control)

---

## System Overview

### Purpose
The Investment Deal Management Platform enables:
- **Corporates** → Post investment deals, track fundraising
- **Investors** → Discover deals, receive recommendations, invest funds
- **Admins** → Oversee ecosystem, analytics, platform management

### Key Principles
- **Multi-tenancy**: Three distinct user roles with isolated permissions
- **Real-time**: Instant deal status updates and investment processing
- **Scalability**: Connection pooling, caching, indexed queries
- **Security**: JWT auth, rate limiting, input validation, SQL injection prevention

---

## Technology Stack

### Backend
- **Runtime**: Node.js 16+
- **Framework**: Express.js 4.x
- **ORM**: Sequelize 6.x (PostgreSQL)

### Database
- **Primary**: PostgreSQL 12+
  - ACID transactions for investments
  - Advanced indexing for complex queries
  - JSON support for flexible fields

### Cache
- **Primary**: Redis (ioredis 5.x)
- **Fallback**: Node-Cache (in-memory LRU)

### Authentication & Authorization
- **JWT**: jsonwebtoken 9.x
  - Access tokens: 15 minutes
  - Refresh tokens: 7 days
- **Password Hashing**: bcryptjs 2.x (10 rounds)

### Validation & Security
- **Schema Validation**: Joi 17.x
- **Security Headers**: Helmet 7.x
- **Rate Limiting**: express-rate-limit 7.x
- **Environment**: dotenv 16.x

### Supporting Libraries
- **Task Scheduling**: node-cron 3.x (hourly deal status updates)
- **UUID Generation**: uuid 9.x
- **HTTP Methods**: Standard REST conventions

---

## Data Flow

### 1. User Registration & Authentication Flow

```
User Registration Request
         ↓
Validate Input (Joi)
         ↓
Check Email Uniqueness
         ↓
Hash Password (bcryptjs, 10 rounds)
         ↓
Create User in DB
         ↓
Return User Profile (no password)
         ↓
Client receives user data

---

User Login Request
         ↓
Validate Input
         ↓
Find User by Email
         ↓
Compare Password Hash
         ↓
Generate Access Token (15m)
         ↓
Generate Refresh Token (7d)
         ↓
Store Refresh Token in DB
         ↓
Return Both Tokens + User Data
```

### 2. Deal Management Flow

```
Create Deal (Corporate)
         ↓
Validate Input (Joi)
         ↓
Calculate Risk Score
         ↓
Insert into deals table
         ↓
Invalidate cache: deals:*
         ↓
Return Deal

---

Update Deal Status (Cron/On-Investment)
         ↓
Check currentRaisedAmount >= targetAmount
         ↓
Check closingDate < now
         ↓
Auto-update status if needed
         ↓
Invalidate caches
         ↓
Send status updated
```

### 3. Investment Flow (Critical - Transaction-Based)

```
Invest Request
         ↓
Validate amount & constraints
         ↓
BEGIN TRANSACTION
         ↓
SELECT deal FOR UPDATE (lock row)
         ↓
Verify deal not closed
         ↓
Verify investor not already invested
         ↓
Create investment record
         ↓
Update deal.currentRaisedAmount
         ↓
Check & update deal.status
         ↓
COMMIT
         ↓
Auto-update other deal statuses
         ↓
Invalidate caches
         ↓
Return investment

On Concurrency Conflict → ROLLBACK, Return 409 Conflict
```

### 4. Deal Recommendation Flow

```
Get Recommendations Request
         ↓
Check Cache (deals:recommended:userId)
         ↓
If cached → Return cached results (5 min TTL)
         ↓
Get Investor Profile (riskAppetite, budget, industries)
         ↓
Fetch all open deals (not invested in)
         ↓
For each deal, calculate matchScore:
   - Risk Match (30%): exact/adjacent level
   - Industry Match (25%): in preferences
   - Budget Match (20%): overlap range
   - ROI Score (15%): normalized expected ROI
   - Popularity Score (10%): fundraising progress
         ↓
Sort by matchScore (descending)
         ↓
Cache results (5 min TTL)
         ↓
Return paginated deals with scores
```

---

## Database Architecture

### Schema Diagram

```
┌─────────────────┐         ┌──────────────────┐
│     users       │         │  refresh_tokens  │
├─────────────────┤         ├──────────────────┤
│ id (PK, UUID)   │◄────────│ id (PK, UUID)    │
│ email (UNIQUE)  │         │ userId (FK)      │
│ password        │         │ token (UNIQUE)   │
│ role (ENUM)     │         │ expiresAt        │
│ firstName       │         │ isRevoked        │
│ lastName        │         │ createdAt        │
│ companyName     │         └──────────────────┘
│ isActive        │
│ createdAt       │
│ updatedAt       │
└────────┬────────┘
         │
    ┌────┴────┐
    │          │
    ▼          ▼
  ┌─────┐  ┌──────────────────┐
  │ inv │  │    deals         │
  │ est │  ├──────────────────┤
  │ ors │  │ id (PK, UUID)    │
  │     │  │ corporateId (FK) │◄─────┐
  │     │  │ companyName      │      │
  │ ▼   │  │ industry         │      │
  │ ┌───┴──┤ expectedROI      │      │
  │ │     │ riskLevel        │      │
  │ │     │ riskScore        │      │
  │ │     │ status           │      │
  │ │     │ targetAmount     │      │
  │ │     │ currentRaisedAmt │      │
  │ │     │ closingDate      │      │
  │ │     │ deletedAt        │      │
  │ │     │ createdAt        │      │
  │ │     │ updatedAt        │      │
  │ │     └──────────────────┘      │
  │ │              │                 │
  │ │         ┌────┴────┐            │
  │ │         │          │           │
  │ │         ▼          ▼           │
  │ │    ┌──────────┐ ┌──────────┐   │
  │ │    │interests │ │investments│  │
  │ │    ├──────────┤ ├──────────┤   │
  │ │    │id        │ │id        │   │
  │ │    │dealId(FK)│ │dealId(FK)│   │
  │ │    │investorId
│ │investorId
│   │amount       │ │amount       │   │
  │ │    │createdAt
│ │status      │   │
  │ │    └──────────┘ └──────────┘   │
  │ │                                  │
  │ └──────────────────────────────────┘
  │
  └────────────────────────────────┘

┌──────────────────────────────────────┐
│  investor_preferences               │
├──────────────────────────────────────┤
│ id (PK, UUID)                        │
│ userId (FK, UNIQUE) → users.id       │
│ riskAppetite (ENUM)                  │
│ preferredIndustries (JSON array)     │
│ minBudget (DECIMAL)                  │
│ maxBudget (DECIMAL)                  │
│ createdAt                            │
│ updatedAt                            │
└──────────────────────────────────────┘
```

### Indexes

```sql
-- Users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Deals
CREATE INDEX idx_deals_status_closingDate ON deals(status, "closingDate");
CREATE INDEX idx_deals_industry ON deals(industry);
CREATE INDEX idx_deals_riskLevel ON deals("riskLevel");
CREATE INDEX idx_deals_deletedAt ON deals("deletedAt");
CREATE INDEX idx_deals_corporateId ON deals("corporateId");

-- Investments
CREATE UNIQUE INDEX idx_investments_dealId_investorId ON investments("dealId", "investorId");
CREATE INDEX idx_investments_dealId ON investments("dealId");
CREATE INDEX idx_investments_investorId ON investments("investorId");

-- Interests
CREATE UNIQUE INDEX idx_interests_dealId_investorId ON interests("dealId", "investorId");
CREATE INDEX idx_interests_dealId ON interests("dealId");

-- Investor Preferences
CREATE INDEX idx_investor_preferences_userId ON investor_preferences("userId");

-- Refresh Tokens
CREATE INDEX idx_refresh_tokens_userId ON refresh_tokens("userId");
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);
```

---

## API Architecture

### Request/Response Flow

```
┌──────────────────────────────────────┐
│  HTTP Request with Headers/Body      │
└──────────────┬───────────────────────┘
               ▼
┌──────────────────────────────────────┐
│  Security Middleware                 │
│  - Helmet headers                    │
│  - CORS                              │
│  - JSON parsing                      │
└──────────────┬───────────────────────┘
               ▼
┌──────────────────────────────────────┐
│  Rate Limiting Middleware            │
│  - Global: 100 req/15min             │
│  - Auth: 10 req/min                  │
└──────────────┬───────────────────────┘
               ▼
┌──────────────────────────────────────┐
│  Authentication Middleware           │
│  - Extract & verify JWT              │
│  - Set req.user                      │
└──────────────┬───────────────────────┘
               ▼
┌──────────────────────────────────────┐
│  Authorization Middleware            │
│  - Check role permissions            │
└──────────────┬───────────────────────┘
               ▼
┌──────────────────────────────────────┐
│  Validation Middleware               │
│  - Joi schema validation             │
│  - Sanitize input                    │
└──────────────┬───────────────────────┘
               ▼
┌──────────────────────────────────────┐
│  Route Handler (Controller)          │
│  - Parse request                     │
│  - Call service                      │
└──────────────┬───────────────────────┘
               ▼
┌──────────────────────────────────────┐
│  Service Layer                       │
│  - Business logic                    │
│  - Call repositories                 │
└──────────────┬───────────────────────┘
               ▼
┌──────────────────────────────────────┐
│  Repository Layer                    │
│  - Database queries                  │
│  - ORM operations                    │
└──────────────┬───────────────────────┘
               ▼
┌──────────────────────────────────────┐
│  Sequelize ORM                       │
│  - Execute parameterized queries     │
│  - Prevent SQL injection             │
└──────────────┬───────────────────────┘
               ▼
┌──────────────────────────────────────┐
│  PostgreSQL Database                 │
│  - Transaction handling              │
│  - Index usage                       │
└──────────────┬───────────────────────┘
               ▼
┌──────────────────────────────────────┐
│  Cache Layer                         │
│  - Redis (primary)                   │
│  - Node-Cache (fallback)             │
└──────────────┬───────────────────────┘
               ▼
┌──────────────────────────────────────┐
│  Response JSON                       │
└──────────────────────────────────────┘

On Error:
  Any Layer → Error Handler → JSON Response (with statusCode, error, message)
```

---

## Security Architecture

### Authentication & Authorization

```
┌─────────────────────────────────────┐
│  User Submits Credentials           │
└────────────┬────────────────────────┘
             ▼
┌─────────────────────────────────────┐
│  Hash Comparison (bcryptjs)         │
│  compare(input, stored_hash)        │
└────────────┬────────────────────────┘
             ▼
┌─────────────────────────────────────┐
│  Generate Tokens                    │
│  Access (15m): { id, email, role }  │
│  Refresh (7d): { id }               │
└────────────┬────────────────────────┘
             ▼
┌─────────────────────────────────────┐
│  Store Refresh Token                │
│  In DB with expiry timestamp        │
│  Can be revoked anytime             │
└────────────┬────────────────────────┘
             ▼
┌─────────────────────────────────────┐
│  Return to Client                   │
│  { accessToken, refreshToken, user }│
└─────────────────────────────────────┘

---

Protected Endpoint:
┌─────────────────────────────────────┐
│  Authorization: Bearer <accessToken>│
└────────────┬────────────────────────┘
             ▼
┌─────────────────────────────────────┐
│  Verify JWT Signature               │
│  Extract payload: { id, email, role}│
└────────────┬────────────────────────┘
             ▼
┌─────────────────────────────────────┐
│  Check Role Permissions             │
│  if (roles.includes(req.user.role)) │
└────────────┬────────────────────────┘
             ▼
┌─────────────────────────────────────┐
│  Grant Access                       │
└─────────────────────────────────────┘
```

### Token Rotation (Refresh Flow)

```
Client has expired accessToken
         ↓
Submit refreshToken to /auth/refresh
         ↓
Verify refreshToken signature
         ↓
Check in DB: not revoked, not expired
         ↓
Revoke old refreshToken (set isRevoked=true)
         ↓
Generate new accessToken (15m)
         ↓
Generate new refreshToken (7d)
         ↓
Store new refreshToken in DB
         ↓
Return new tokens to client
```

---

## Caching Strategy

### Cache Layers & TTLs

| Resource | Cache Key | TTL | Invalidation |
|----------|-----------|-----|--------------|
| Deal List | `deals:list:{queryHash}` | 120s | Deal create/update/delete |
| Deal Detail | `deals:detail:{dealId}` | 600s | Deal update |
| Recommendations | `deals:recommended:{userId}` | 300s | Profile update, investment made |

### Cache Implementation

```
┌──────────────────────────────┐
│  Request for Data            │
└────────┬─────────────────────┘
         ▼
┌──────────────────────────────┐
│  Check Redis                 │
│  ├─ If hit → Return cached   │
│  └─ If miss → Continue       │
└────────┬─────────────────────┘
         ▼
┌──────────────────────────────┐
│  Check Node-Cache            │
│  ├─ If hit → Return cached   │
│  └─ If miss → Query DB       │
└────────┬─────────────────────┘
         ▼
┌──────────────────────────────┐
│  Query Database              │
└────────┬─────────────────────┘
         ▼
┌──────────────────────────────┐
│  Store in Redis (primary)    │
│  Store in Node-Cache (backup)│
└────────┬─────────────────────┘
         ▼
┌──────────────────────────────┐
│  Return to Client            │
└──────────────────────────────┘

---

Cache Invalidation:

Update Operation
         ↓
Modify Database
         ↓
Delete relevant cache keys:
  - Exact match: cacheDelete(key)
  - Pattern match: cacheDeletePattern(pattern)
         ↓
Next request gets fresh data from DB
         ↓
Cache repopulated
```

---

## Concurrency Control

### Problem: Race Conditions in Investments

```
Timeline without locking:
─────────────────────────────
Investor A: Read deal (raised: $0)     T=0ms
Investor B: Read deal (raised: $0)     T=5ms
Investor A: Validate (ok, < target)    T=10ms
Investor B: Validate (ok, < target)    T=15ms
Investor A: Create investment          T=20ms
Investor B: Create investment          T=25ms
Investor A: Update raised to $50k      T=30ms
Investor B: Update raised to $50k ❌   T=35ms
              ^ LOST UPDATE!

Both think they invested $50k, but only one was recorded!
```

### Solution: SELECT FOR UPDATE

```javascript
// Repository: investmentRepository.investWithTransaction()

const transaction = await sequelize.transaction();

// Lock the deal row
const deal = await Deal.findByPk(dealId, { 
  lock: transaction.LOCK.UPDATE,  // ← PREVENTS CONCURRENT ACCESS
  transaction 
});

// Now no other transaction can read/write this deal until we commit
if (deal.currentRaisedAmount + amount > deal.targetAmount) {
  // REJECT with 409 Conflict
}

// Safe to create investment
await Investment.create({ dealId, investorId, amount }, { transaction });

// Safe to update
await deal.update({ currentRaisedAmount: newAmount }, { transaction });

await transaction.commit(); // ← UNLOCK
```

### Timeline with Locking:
```
─────────────────────────────
Investor A: Read deal (LOCK)   T=0ms
Investor B: Read deal (WAIT)   T=5ms   ⏳ Blocked
Investor A: Validate (ok)      T=10ms
Investor A: Create investment  T=15ms
Investor A: Update raised      T=20ms
Investor A: COMMIT (UNLOCK)    T=25ms
Investor B: Read deal (ok)     T=26ms  ✓ Now proceeds
Investor B: Validate (fail)    T=27ms  ✓ Correct rejection
Investor B: ROLLBACK           T=28ms
```

---

## Scalability Considerations

### Database Connection Pool
```javascript
{
  max: 5,        // Dev: 5 connections
  min: 0,        // Scale down to 0
  acquire: 30s,  // Wait max 30s for connection
  idle: 10s      // Return to pool after 10s
}

// Production
{
  max: 20,       // Prod: 20 connections
  min: 5,        // Min 5 active
  acquire: 30s,
  idle: 10s
}
```

### Query Optimization
- Only SELECT required columns (no `SELECT *`)
- Use indexes for WHERE, JOIN, ORDER BY
- Limit results with LIMIT/OFFSET
- Eager load relationships where needed

### Caching Benefits
- Reduces DB load by 70-80% for read-heavy operations
- Serves recommendations instantly from cache
- Automatic fallback to Node-Cache if Redis down

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────┐
│  Client (Web/Mobile)                            │
└────────────┬────────────────────────────────────┘
             │ HTTPS
             ▼
┌─────────────────────────────────────────────────┐
│  Load Balancer / Reverse Proxy (nginx)          │
│  - TLS termination                              │
│  - Rate limiting                                │
│  - Caching headers                              │
└────────────┬────────────────────────────────────┘
             │
     ┌───────┼───────┐
     │       │       │
     ▼       ▼       ▼
   ┌─────┬─────┬─────┐
   │ API │ API │ API │  ← Multiple instances
   │  1  │  2  │  3  │     for HA
   └──┬──┴──┬──┴──┬──┘
      │     │     │
      └─────┼─────┘
            │
      ┌─────┴─────┐
      │           │
      ▼           ▼
  PostgreSQL   Redis Cluster
  (Primary +    (Multi-node
   Replicas)    for HA)
```

---

## Monitoring & Observability

### Recommended Metrics
- Request latency (P50, P95, P99)
- Error rate by endpoint
- Cache hit ratio
- Database query execution time
- Transaction rollback rate
- Active connections pool usage

### Logging
- All requests logged with timestamp, method, path, status
- Errors logged with full stack traces
- Cache operations logged in development

---

## Conclusion

This architecture provides:
- ✅ **Scalability**: Connection pooling, caching, indexed queries
- ✅ **Reliability**: Transactions, concurrency control, rollback
- ✅ **Security**: JWT auth, rate limiting, input validation
- ✅ **Performance**: Multi-layer cache, query optimization
- ✅ **Maintainability**: Layered architecture, separation of concerns
