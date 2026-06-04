# Investment Deal Management Platform - Backend

A production-ready Express.js backend for a multi-role investment deal management platform. Corporates post investment deals, Investors discover and fund them, and Admins oversee the ecosystem.

## ✨ Features

- **Multi-Role Authentication**: Investor, Corporate, Admin roles with JWT-based access control
- **Deal Management**: Create, update, and track investment deals with automatic status management
- **Smart Matching Algorithm**: AI-powered deal recommendations based on investor profile
- **Investment Engine**: Secure, transaction-based investment handling with concurrency control
- **Analytics**: Real-time deal analytics, trends, and platform overview
- **Caching Layer**: Redis with in-memory fallback for high performance
- **Rate Limiting**: Configurable request limiting per endpoint
- **Database Transactions**: ACID compliance for financial operations
- **Input Validation**: Joi-based validation on all endpoints

---

## 🏗️ Architecture

### Layered Architecture

```
┌─────────────────────────────────────────────┐
│              Express.js Server              │
├─────────────────────────────────────────────┤
│  Routes (Express Router)                    │
│  ↓                                          │
│  Middleware (Auth, Validation, Rate Limit)  │
│  ↓                                          │
│  Controllers (Request handlers)             │
│  ↓                                          │
│  Services (Business Logic)                  │
│  ↓                                          │
│  Repositories (Data Access)                 │
│  ↓                                          │
│  Models (Sequelize ORM)                     │
├─────────────────────────────────────────────┤
│  PostgreSQL Database                        │
├─────────────────────────────────────────────┤
│  Cache Layer (Redis/Node-Cache)             │
│  Cron Jobs (Deal Status Auto-update)        │
└─────────────────────────────────────────────┘
```

### Folder Structure

```
.
├── src/
│   ├── index.js                 # Entry point
│   ├── config/                  # Configuration
│   │   ├── database.js
│   │   └── cache.js
│   ├── models/                  # Sequelize models
│   │   ├── User.js
│   │   ├── Deal.js
│   │   ├── Investment.js
│   │   ├── Interest.js
│   │   ├── InvestorPreference.js
│   │   ├── RefreshToken.js
│   │   └── index.js
│   ├── repositories/            # Data access layer
│   │   ├── userRepository.js
│   │   ├── dealRepository.js
│   │   ├── investmentRepository.js
│   │   ├── interestRepository.js
│   │   ├── investorPreferenceRepository.js
│   │   └── refreshTokenRepository.js
│   ├── services/                # Business logic
│   │   ├── authService.js
│   │   ├── dealService.js
│   │   ├── investmentService.js
│   │   ├── investorProfileService.js
│   │   ├── matchingService.js
│   │   └── analyticsService.js
│   ├── controllers/             # HTTP request handlers
│   │   ├── authController.js
│   │   ├── dealController.js
│   │   ├── investmentController.js
│   │   ├── investorProfileController.js
│   │   └── analyticsController.js
│   ├── routes/                  # Express routes
│   │   ├── authRoutes.js
│   │   ├── dealRoutes.js
│   │   ├── investmentRoutes.js
│   │   ├── investorRoutes.js
│   │   └── analyticsRoutes.js
│   ├── middleware/              # Custom middleware
│   │   ├── auth.js
│   │   ├── validation.js
│   │   ├── errorHandler.js
│   │   ├── rateLimiter.js
│   │   └── security.js
│   ├── validators/              # Joi schemas
│   │   └── schemas.js
│   └── jobs/                    # Cron jobs
│       └── dealStatusCron.js
├── db/
│   ├── config.js                # Sequelize config
│   └── seed.js                  # Database seeding
├── package.json
├── .env
├── .env.example
└── README.md
```

---

## 📊 Database Schema

### Users Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  password VARCHAR NOT NULL,
  role ENUM('investor', 'corporate', 'admin') NOT NULL,
  firstName VARCHAR NOT NULL,
  lastName VARCHAR NOT NULL,
  companyName VARCHAR,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

### Deals Table

```sql
CREATE TABLE deals (
  id UUID PRIMARY KEY,
  corporateId UUID FOREIGN KEY,
  companyName VARCHAR NOT NULL,
  industry VARCHAR NOT NULL,
  investmentRequired DECIMAL(18,2) NOT NULL,
  expectedROI DECIMAL(5,2) NOT NULL,
  riskLevel ENUM('low', 'medium', 'high') NOT NULL,
  riskScore INTEGER,
  status ENUM('open', 'partially_filled', 'closed') DEFAULT 'open',
  description TEXT,
  minInvestment DECIMAL(18,2) NOT NULL,
  maxInvestment DECIMAL(18,2) NOT NULL,
  targetAmount DECIMAL(18,2) NOT NULL,
  currentRaisedAmount DECIMAL(18,2) DEFAULT 0,
  closingDate TIMESTAMP NOT NULL,
  tags JSON,
  deletedAt TIMESTAMP,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);

CREATE INDEX idx_deals_status_closingDate ON deals(status, closingDate);
CREATE INDEX idx_deals_industry ON deals(industry);
CREATE INDEX idx_deals_riskLevel ON deals(riskLevel);
CREATE INDEX idx_deals_deletedAt ON deals(deletedAt);
CREATE INDEX idx_deals_corporateId ON deals(corporateId);
```

### Investments Table

```sql
CREATE TABLE investments (
  id UUID PRIMARY KEY,
  dealId UUID FOREIGN KEY,
  investorId UUID FOREIGN KEY,
  amount DECIMAL(18,2) NOT NULL,
  status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'confirmed',
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP,
  UNIQUE(dealId, investorId)
);

CREATE INDEX idx_investments_dealId ON investments(dealId);
CREATE INDEX idx_investments_investorId ON investments(investorId);
CREATE INDEX idx_investments_dealId_investorId ON investments(dealId, investorId);
```

### Interests Table

```sql
CREATE TABLE interests (
  id UUID PRIMARY KEY,
  dealId UUID FOREIGN KEY,
  investorId UUID FOREIGN KEY,
  amount DECIMAL(18,2),
  createdAt TIMESTAMP,
  UNIQUE(dealId, investorId)
);

CREATE INDEX idx_interests_dealId ON interests(dealId);
CREATE INDEX idx_interests_investorId ON interests(investorId);
```

### Investor Preferences Table

```sql
CREATE TABLE investor_preferences (
  id UUID PRIMARY KEY,
  userId UUID UNIQUE FOREIGN KEY,
  riskAppetite ENUM('low', 'medium', 'high') DEFAULT 'medium',
  preferredIndustries JSON,
  minBudget DECIMAL(18,2),
  maxBudget DECIMAL(18,2),
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);

CREATE INDEX idx_investor_preferences_userId ON investor_preferences(userId);
```

### Refresh Tokens Table

```sql
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY,
  userId UUID FOREIGN KEY,
  token TEXT UNIQUE NOT NULL,
  expiresAt TIMESTAMP NOT NULL,
  isRevoked BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP
);

CREATE INDEX idx_refresh_tokens_userId ON refresh_tokens(userId);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);
```

---

## 🤖 Smart Matching Algorithm

The recommendation engine scores deals on 5 dimensions:

### Match Score Calculation

```
matchScore = (riskMatch × 30) + (industryMatch × 25) + (budgetMatch × 20) 
           + (roiScore × 15) + (popularityScore × 10)

Scale: 0-100
```

### Components

| Component | Weight | Calculation |
|-----------|--------|-------------|
| **Risk Match** | 30% | Exact match = 1.0, adjacent level = 0.5, no match = 0 |
| **Industry Match** | 25% | Deal industry in investor's preferences = 1.0, else = 0 |
| **Budget Match** | 20% | Perfect overlap = 1.0, partial overlap = 0.5, no overlap = 0 |
| **ROI Score** | 15% | Normalized: min(expectedROI / 100, 1.0) |
| **Popularity Score** | 10% | Normalized: currentRaisedAmount / targetAmount |

### Example

**Investor Profile:**
- Risk Appetite: medium
- Preferred Industries: [FinTech, Tech]
- Budget: $20K - $100K

**Deal:**
- Risk Level: medium ✓ (1.0 match)
- Industry: FinTech ✓ (1.0 match)
- Investment Range: $10K - $50K ✓ (perfect overlap, 1.0 match)
- Expected ROI: 25% (0.25 score)
- Popularity: 60% funded (0.6 score)

**Score:**
- (1.0 × 30) + (1.0 × 25) + (1.0 × 20) + (0.25 × 15) + (0.6 × 10)
- = 30 + 25 + 20 + 3.75 + 6 = **84.75**

---

## 🔄 Investment Flow & Concurrency Control

### Deal Status Auto-Update Logic

**Triggered on:**
1. Every hour (cron job)
2. After every investment
3. On deal creation/update

**Logic:**
```javascript
if (currentRaisedAmount >= targetAmount) {
  status = 'closed'
} else if (closingDate < now) {
  status = 'closed'
} else if (currentRaisedAmount > 0) {
  status = 'partially_filled'
} else {
  status = 'open'
}
```

### Investment Transaction

Uses **SELECT FOR UPDATE** to prevent race conditions:

```
1. BEGIN TRANSACTION
2. LOCK deal row (SELECT ... FOR UPDATE)
3. Validate: amount, deal status, investor not already invested
4. Create investment record
5. Update deal.currentRaisedAmount
6. Check and update deal.status if needed
7. COMMIT
8. On conflict → 409 Conflict, ROLLBACK
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 16+
- PostgreSQL 12+
- Redis (optional; falls back to node-cache)
- npm 8+

### Installation

1. **Clone and navigate:**
   ```bash
   cd authentication
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

3. **Seed database:**
   ```bash
   npm run seed
   ```

4. **Start server:**
   ```bash
   npm run dev     # Development with hot reload
   npm start       # Production
   ```

Server starts on `http://localhost:5000`

---

## 📚 API Endpoints

### Authentication

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/auth/register` | No | All | Register new user |
| POST | `/auth/login` | No | All | Login and get tokens |
| POST | `/auth/refresh` | No | All | Refresh access token |
| POST | `/auth/logout` | Yes | All | Logout and revoke tokens |

### Deals

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/deals` | No | All | List deals with filters |
| GET | `/deals/:id` | No | All | Get deal details |
| GET | `/deals/recommended` | Yes | Investor | Get recommended deals |
| POST | `/deals` | Yes | Corporate | Create deal |
| PATCH | `/deals/:id` | Yes | Corporate | Update deal (owner only) |
| DELETE | `/deals/:id` | Yes | Corporate | Soft delete deal |

### Investments

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/investments/:id/interest` | Yes | Investor | Express interest |
| POST | `/investments/:id/invest` | Yes | Investor | Invest in deal |
| GET | `/investments/deal/:id` | Yes | All | Get deal investments |
| GET | `/investments/investor/my-investments` | Yes | Investor | Get own investments |

### Investor Profile

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/investors/profile` | Yes | Investor | Get investor profile |
| PUT | `/investors/profile` | Yes | Investor | Update investor profile |

### Analytics

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/analytics/deals/:id` | Yes | Corp/Admin | Get deal analytics |
| GET | `/analytics/trends` | Yes | Admin | Get investment trends |
| GET | `/analytics/overview` | Yes | Admin | Get platform overview |

---

## 🔐 Authentication

### Token-Based Flow

1. **Register & Login:**
   - User registers with email, password, role
   - Login returns `accessToken` (15min) + `refreshToken` (7d)

2. **Protected Endpoints:**
   - Include `Authorization: Bearer <accessToken>` header
   - Auto-refreshed via `/auth/refresh` when expired

3. **Token Rotation:**
   - Each refresh invalidates old token
   - Old tokens stored as revoked in DB

### Test Credentials

```
Investor:  investor1@example.com / password123
Corporate: corporate1@example.com / password123
Admin:     admin@example.com / password123
```

---

## 🔍 Filtering & Pagination

### Query Parameters

**Deals Filtering:**
```
GET /deals?industry=Tech&riskLevel=medium&minROI=10&maxROI=30&limit=20&offset=0&sortBy=roi&order=desc
```

- `industry`: String
- `riskLevel`: low | medium | high
- `minROI`, `maxROI`: Numbers (%)
- `minInvestment`, `maxInvestment`: Numbers
- `sortBy`: roi | popularity | closingDate
- `order`: asc | desc
- `limit`: Max 100 (default 20)
- `offset`: Pagination offset (default 0)

**All filters applied in DB** (no JavaScript filtering)

---

## 💾 Caching Strategy

| Resource | Cache Key | TTL | Invalidate On |
|----------|-----------|-----|----------------|
| Deal list | `deals:list:{queryHash}` | 2 min | Create/update/delete deal |
| Deal detail | `deals:detail:{dealId}` | 10 min | Update deal |
| Recommendations | `deals:recommended:{userId}` | 5 min | Profile update |

**Cache Layer:**
- Primary: Redis
- Fallback: Node-Cache (LRU, in-memory)

---

## 📋 Validation Rules

### Deal Creation

```json
{
  "companyName": "required, string",
  "industry": "required, string",
  "investmentRequired": "required, positive number",
  "expectedROI": "required, 0-1000",
  "riskLevel": "required, low|medium|high",
  "minInvestment": "required, positive number",
  "maxInvestment": "required, positive number",
  "targetAmount": "required, positive number",
  "closingDate": "required, ISO date (future)",
  "description": "optional, string",
  "tags": "optional, string array"
}
```

### Investment

```json
{
  "amount": "required, positive number",
  "constraint": "amount >= deal.minInvestment AND amount <= deal.maxInvestment",
  "constraint": "investor must not have invested before",
  "constraint": "deal.status !== 'closed'"
}
```

---

## 🛡️ Security Features

- **HTTPS Headers**: Helmet.js for secure defaults
- **Rate Limiting**: 
  - Global: 100 req/15min per IP
  - Auth: 10 req/min on `/auth/*`
- **Input Validation**: Joi schemas on all POST/PATCH
- **SQL Injection**: Parameterized queries via Sequelize ORM
- **Password Hashing**: bcryptjs (10 salt rounds)
- **JWT Secrets**: Configurable via `.env`
- **CORS**: Configured for frontend integration

---

## 🧪 Testing the API

### 1. Register
```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "role": "investor",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 3. List Deals
```bash
curl http://localhost:5000/deals?limit=10
```

### 4. Get Recommendations
```bash
curl http://localhost:5000/deals/recommended \
  -H "Authorization: Bearer <accessToken>"
```

### 5. Invest in Deal
```bash
curl -X POST http://localhost:5000/investments/{dealId}/invest \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{"amount": 50000}'
```

---

## 📈 Performance Optimizations

1. **Connection Pooling**: Sequelize pool (5-20 connections)
2. **Index Strategy**: Composite indexes on frequently filtered columns
3. **Cursor Pagination**: Offset-based pagination with limits
4. **Lazy Loading**: Only select required fields
5. **Cache Invalidation**: Pattern-based cache deletion
6. **Transaction Isolation**: READ_COMMITTED for deal investments

---

## 🔧 Troubleshooting

### "Cannot find module 'pg'"
```bash
npm install
```

### "Database connection refused"
- Verify PostgreSQL is running
- Check credentials in `.env`
- Ensure DB exists: `CREATE DATABASE investment_deals;`

### "Redis connection failed"
- Falls back to node-cache automatically
- Set `REDIS_HOST=127.0.0.1` if Redis is local

### Port already in use
```bash
PORT=5001 npm run dev
```

---

## 📝 Environment Variables

```env
PORT                        # Server port (default: 5000)
NODE_ENV                    # Environment (development|production)
DB_HOST                     # PostgreSQL host
DB_PORT                     # PostgreSQL port (default: 5432)
DB_USER                     # Database user
DB_PASSWORD                 # Database password
DB_NAME                     # Database name
JWT_ACCESS_SECRET           # Secret for access tokens
JWT_REFRESH_SECRET          # Secret for refresh tokens
JWT_ACCESS_EXPIRY           # Access token TTL (default: 15m)
JWT_REFRESH_EXPIRY          # Refresh token TTL (default: 7d)
REDIS_HOST                  # Redis host (optional)
REDIS_PORT                  # Redis port (default: 6379)
CACHE_DEALS_LIST_TTL        # List cache TTL in seconds (default: 120)
CACHE_DEALS_RECOMMENDED_TTL # Recommendation cache TTL (default: 300)
RATE_LIMIT_WINDOW_MS        # Rate limit window (default: 900000)
RATE_LIMIT_MAX_REQUESTS     # Max requests per window (default: 100)
```

---

## 📚 Documentation

- **Models**: See `src/models/` for entity definitions
- **Services**: Business logic in `src/services/`
- **API Docs**: See `postman_collection.json`
- **Database**: See schema above

---

## 🚀 Deployment

### Docker (Recommended)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src ./src
COPY db ./db
ENV NODE_ENV=production
EXPOSE 5000
CMD ["npm", "start"]
```

### Environment for Production

```env
NODE_ENV=production
JWT_ACCESS_SECRET=<generate-secure-random-key>
JWT_REFRESH_SECRET=<generate-secure-random-key>
REDIS_HOST=<production-redis-host>
DB_HOST=<production-db-host>
# ... other vars
```

---

## 📄 License

MIT

---

## 🤝 Support

For issues or feature requests, please create an issue in the repository.

---

**Built with ❤️ for investment deal management**
