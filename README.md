# Guardian Backend

A decentralized, anonymous platform for reporting harmful and illegal online content (CSAM/POCSO violations) built on blockchain technology with IPFS storage.

## Architecture

- **Blockchain**: Ethereum (Sepolia testnet) as single source of truth
- **Storage**: IPFS for evidence files
- **Database**: PostgreSQL as metadata cache
- **Authentication**: Wallet-signature-based JWT (authorities only)
- **Anonymity**: Zero reporter identity storage or tracking

## Prerequisites

- Node.js >= 18.0.0
- PostgreSQL >= 13
- IPFS (kubo) node running locally
- Ethereum wallet with Sepolia testnet ETH

## Installation

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your configuration
# IMPORTANT: Set all required values

# Start PostgreSQL and IPFS node
# Ensure IPFS is running on http://127.0.0.1:5001

# Run database migrations
npm run migrate

# Start server
npm start

# Development mode with auto-reload
npm run dev
```

## Environment Variables

See `.env.example` for all required variables. Critical ones:

- `JWT_SECRET`: Must be at least 64 characters
- `BACKEND_PRIVATE_KEY`: Funded wallet for blockchain transactions
- `CONTRACT_ADDRESS_SEPOLIA`: Deployed smart contract address
- `SEPOLIA_RPC_URL`: Ethereum RPC endpoint

### Supported Networks

1. **Sepolia** (Primary) - Ethereum testnet
2. **Ganache** - Local development blockchain (http://127.0.0.1:7545, chainId: 5777)
3. **HyperEVM** - HyperEVM testnet
4. **Arbitrum One** - Arbitrum L2 mainnet (real ARB)
5. **BSC Mainnet** - Binance Smart Chain mainnet (real BNB)

## API Endpoints

### Public Routes (Anonymous)

#### Submit Report
```
POST /api/reports
Content-Type: multipart/form-data

Fields:
- category: enum (CSAM|CHILD_ABUSE|TRAFFICKING|GROOMING|OTHER) - required
- victimName: string (optional, max 255 chars)
- victimContact: string (optional, max 255 chars)
- incidentDate: date (required, format: YYYY-MM-DD)
- incidentTime: time (required, format: HH:MM or HH:MM:SS)
- platform: string (required, max 255 chars)
- suspectName: string (required, max 255 chars)
- suspectContact: string (required, max 255 chars)
- country: string (required, max 100 chars)
- matter: text (required, max 5000 chars)
- evidence: file (optional, max 50MB)

Response: { reportId, txHash, contractReportId, status, evidenceCID }
```

#### Check Report Status
```
GET /api/reports/:reportId/status

Response: { reportId, status, riskLevel, priority, lastUpdated, txHash }
```

#### Verify Report on Blockchain
```
GET /api/reports/:reportId/verify

Response: { contractReportId, url, status, txHash, blockNumber, chainVerified }
```

#### Upload Evidence
```
POST /api/evidence/upload
Content-Type: multipart/form-data

Fields:
- evidence: file (required)

Response: { cid, gateway, size }
```

### Authentication Routes

#### Get Nonce
```
GET /api/auth/nonce/:walletAddress

Response: { nonce, message, expiresIn }
```

#### Verify Signature
```
POST /api/auth/verify
Content-Type: application/json

Body: { walletAddress, signature }

Response: { accessToken, authority }
Sets httpOnly cookie: refreshToken
```

#### Refresh Token
```
POST /api/auth/refresh

Response: { accessToken }
```

#### Logout
```
POST /api/auth/logout

Response: { success: true }
```

### Dashboard Routes (Requires JWT)

#### Get Reports
```
GET /api/dashboard/reports?status=PENDING&page=1&limit=20

Response: { reports, total, page, limit, totalPages }
```

#### Get Report Detail
```
GET /api/dashboard/reports/:reportId

Response: { report, statusHistory, auditLog, chainData, evidenceUrl }
```

#### Update Status
```
PATCH /api/dashboard/reports/:reportId/status
Content-Type: application/json

Body: { status, note }

Response: { txHash, newStatus, report }
```

#### Update Risk Level
```
PATCH /api/dashboard/reports/:reportId/risk
Content-Type: application/json

Body: { riskLevel }

Response: { txHash, newRiskLevel }
```

#### Update Priority
```
PATCH /api/dashboard/reports/:reportId/priority
Content-Type: application/json

Body: { priority }

Response: { txHash, newPriority }
```

#### Get Audit Logs
```
GET /api/dashboard/audit-logs?reportId=xxx&page=1&limit=50

Response: { logs, total, page, limit, totalPages }
```

#### Get Statistics
```
GET /api/dashboard/stats

Response: { total, byStatus, byRiskLevel, byCategory, recentActivity, resolvedThisMonth }
```

### Admin Routes (Requires JWT + ADMIN role)

#### Create Authority
```
POST /api/admin/authorities
Content-Type: application/json

Body: { walletAddress, role, jurisdiction }

Response: { authority }
```

#### Get Authorities
```
GET /api/admin/authorities

Response: { authorities }
```

#### Update Authority
```
PATCH /api/admin/authorities/:walletAddress
Content-Type: application/json

Body: { isActive, jurisdiction, role }

Response: { authority }
```

#### Delete Authority (Soft Delete)
```
DELETE /api/admin/authorities/:walletAddress

Response: { success: true }
```

## Security Features

- Helmet.js with strict CSP
- CORS with explicit origin whitelist
- Rate limiting on all routes (stricter on public endpoints)
- No IP logging on anonymous routes
- JWT with short expiry (15min access, 2hr refresh)
- httpOnly + secure + sameSite cookies
- Input sanitization via express-validator
- File type and size validation
- No disk storage for uploaded files (memory → IPFS only)

## Database Schema

### Reports
- Metadata cache for blockchain records
- Links to chain via txHash and contractReportId
- No reporter identity stored

### Authorities
- Wallet-based identity only
- Role-based access (ADMIN, AUTHORITY)
- Soft delete (isActive flag)

### AuditLog
- Immutable audit trail
- Links all actions to blockchain transactions

### StatusUpdate
- History of all status changes
- Blockchain-backed with txHash

## Blockchain Integration

Smart contract functions:
- `submitReport()` - Create new report
- `updateStatus()` - Change report status
- `updateRiskLevel()` - Modify risk assessment
- `updatePriority()` - Adjust priority
- `getReport()` - Fetch report data

All state changes write to blockchain first, then sync to database.

## IPFS Integration

- Local kubo node required
- Files pinned automatically
- CIDv1 for content addressing
- Gateway URL configurable

## Development

```bash
# Watch mode
npm run dev

# Database migrations
npm run migrate
npm run migrate:undo

# Seed database (if seeds created)
npm run seed
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use strong `JWT_SECRET` (64+ chars)
3. Enable HTTPS
4. Configure secure cookie settings
5. Set up PostgreSQL with SSL
6. Use production IPFS node
7. Deploy smart contract to mainnet
8. Fund backend wallet adequately
9. Set up monitoring and logging
10. Configure firewall rules

## License

MIT
