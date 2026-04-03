# Guardian Backend - API Testing Guide

## Test Environment Setup

```bash
# 1. Start Ganache local blockchain
# Open Ganache GUI or run: ganache-cli -p 7545

# 2. Start IPFS node
ipfs daemon

# 3. Start PostgreSQL
# Ensure PostgreSQL is running on localhost:5432

# 4. Configure .env for local testing
cp .env.example .env
# Set GANACHE_RPC_URL=http://127.0.0.1:7545
# Set CONTRACT_ADDRESS_GANACHE=<deployed_contract_address>
# Set BACKEND_PRIVATE_KEY=<ganache_account_private_key>

# 5. Deploy smart contract to Ganache
# (See deployment instructions below)

# 6. Start backend server
npm run dev
```

---

## 1. Submit Report (Anonymous) - Complete Example

### Endpoint
```
POST http://localhost:3000/api/reports
Content-Type: multipart/form-data
```

### Test Data (All Required Fields)

```json
{
  "category": "CSAM",
  "victimName": "Anonymous Victim",
  "victimContact": "+1-555-0123",
  "incidentDate": "2024-01-15",
  "incidentTime": "14:30:00",
  "platform": "Facebook",
  "suspectName": "John Suspect",
  "suspectContact": "@suspect_handle_123",
  "country": "United States",
  "matter": "Detailed description of the incident. This field contains the complete report narrative including what happened, when it happened, and any other relevant details that authorities need to know. The matter field can contain up to 5000 characters to provide comprehensive information about the case.",
  "evidence": <file upload>
}
```

### cURL Command (With File)
```bash
curl -X POST http://localhost:3000/api/reports \
  -F "category=CSAM" \
  -F "victimName=Anonymous Victim" \
  -F "victimContact=+1-555-0123" \
  -F "incidentDate=2024-01-15" \
  -F "incidentTime=14:30:00" \
  -F "platform=Facebook" \
  -F "suspectName=John Suspect" \
  -F "suspectContact=@suspect_handle_123" \
  -F "country=United States" \
  -F "matter=Detailed description of the incident. This field contains the complete report narrative." \
  -F "evidence=@/path/to/evidence.jpg"
```

### cURL Command (Without File)
```bash
curl -X POST http://localhost:3000/api/reports \
  -F "category=CHILD_ABUSE" \
  -F "incidentDate=2024-01-20" \
  -F "incidentTime=09:15" \
  -F "platform=Instagram" \
  -F "suspectName=Jane Doe" \
  -F "suspectContact=jane.doe@email.com" \
  -F "country=Canada" \
  -F "matter=Child abuse content was posted on Instagram account. The content shows explicit material involving minors. Immediate action required."
```

### Expected Response
```json
{
  "success": true,
  "data": {
    "reportId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "txHash": "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
    "contractReportId": "1",
    "status": "PENDING",
    "evidenceCID": "QmXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXx"
  }
}
```

---

## 2. Submit Report - Optional Fields Example

### With Optional Victim Information
```bash
curl -X POST http://localhost:3000/api/reports \
  -F "category=TRAFFICKING" \
  -F "victimName=Sarah Johnson" \
  -F "victimContact=sarah.j@email.com" \
  -F "incidentDate=2024-01-18" \
  -F "incidentTime=22:45:30" \
  -F "platform=WhatsApp" \
  -F "suspectName=Unknown Trafficker" \
  -F "suspectContact=+44-7700-900123" \
  -F "country=United Kingdom" \
  -F "matter=Suspected human trafficking operation. Multiple victims identified. Evidence of coercion and exploitation. Urgent investigation needed."
```

### Without Optional Victim Information
```bash
curl -X POST http://localhost:3000/api/reports \
  -F "category=GROOMING" \
  -F "incidentDate=2024-01-22" \
  -F "incidentTime=16:20" \
  -F "platform=Discord" \
  -F "suspectName=DiscordUser#1234" \
  -F "suspectContact=discord_user_id_123456789" \
  -F "country=Australia" \
  -F "matter=Online grooming behavior detected. Suspect is attempting to establish inappropriate relationship with minor through Discord server. Screenshots available as evidence."
```

---

## 3. Check Report Status (Anonymous)

### Endpoint
```
GET http://localhost:3000/api/reports/{reportId}/status
```

### cURL Command
```bash
curl -X GET http://localhost:3000/api/reports/a1b2c3d4-e5f6-7890-abcd-ef1234567890/status
```

### Expected Response
```json
{
  "success": true,
  "data": {
    "reportId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "status": "UNDER_REVIEW",
    "riskLevel": "HIGH",
    "priority": "P2",
    "lastUpdated": "2024-01-15T18:30:00.000Z",
    "txHash": "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef"
  }
}
```

---

## 4. Verify Report on Blockchain (Anonymous)

### Endpoint
```
GET http://localhost:3000/api/reports/{reportId}/verify
```

### cURL Command
```bash
curl -X GET http://localhost:3000/api/reports/a1b2c3d4-e5f6-7890-abcd-ef1234567890/verify
```

### Expected Response
```json
{
  "success": true,
  "data": {
    "contractReportId": "1",
    "category": "CSAM",
    "victimName": "Anonymous Victim",
    "victimContact": "+1-555-0123",
    "incidentDate": "2024-01-15",
    "incidentTime": "14:30:00",
    "platform": "Facebook",
    "suspectName": "John Suspect",
    "suspectContact": "@suspect_handle_123",
    "country": "United States",
    "matter": "Detailed description of the incident...",
    "evidenceCID": "QmXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXx",
    "status": "UNDER_REVIEW",
    "riskLevel": 2,
    "priority": 1,
    "txHash": "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
    "blockNumber": 12345,
    "timestamp": 1705334400,
    "chainVerified": true
  }
}
```

---

## 5. Upload Evidence Only (Anonymous)

### Endpoint
```
POST http://localhost:3000/api/evidence/upload
Content-Type: multipart/form-data
```

### cURL Command
```bash
curl -X POST http://localhost:3000/api/evidence/upload \
  -F "evidence=@/path/to/screenshot.png"
```

### Expected Response
```json
{
  "success": true,
  "data": {
    "cid": "QmYxYxYxYxYxYxYxYxYxYxYxYxYxYxYxYxYxYxYxYxYx",
    "gateway": "http://127.0.0.1:8080/ipfs/QmYxYxYxYxYxYxYxYxYxYxYxYxYxYxYxYxYxYxYxYxYx",
    "size": 245678
  }
}
```

---

## 6. Authority Authentication Flow

### Step 1: Get Nonce
```bash
curl -X GET http://localhost:3000/api/auth/nonce/0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
```

**Response:**
```json
{
  "success": true,
  "data": {
    "nonce": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "message": "Sign in to Guardian\nNonce: a1b2c3d4-e5f6-7890-abcd-ef1234567890\nTimestamp: 2024-01-15T14:30:00.000Z",
    "expiresIn": 300
  }
}
```

### Step 2: Sign Message (Use MetaMask or ethers.js)
```javascript
// Frontend code example
const message = "Sign in to Guardian\nNonce: a1b2c3d4-e5f6-7890-abcd-ef1234567890\nTimestamp: 2024-01-15T14:30:00.000Z";
const signature = await signer.signMessage(message);
```

### Step 3: Verify Signature
```bash
curl -X POST http://localhost:3000/api/auth/verify \
  -H "Content-Type: application/json" \
  -d '{
    "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
    "signature": "0x1234567890abcdef..."
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "authority": {
      "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
      "role": "AUTHORITY",
      "jurisdiction": "CBI"
    }
  }
}
```

---

## 7. Dashboard - Get Reports (Requires JWT)

### Endpoint
```
GET http://localhost:3000/api/dashboard/reports?status=PENDING&page=1&limit=10
```

### cURL Command
```bash
curl -X GET "http://localhost:3000/api/dashboard/reports?status=PENDING&page=1&limit=10" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Query Parameters
- `status`: PENDING | UNDER_REVIEW | VERIFIED | REJECTED | ESCALATED | RESOLVED
- `riskLevel`: LOW | MEDIUM | HIGH | CRITICAL
- `priority`: P1 | P2 | P3 | P4
- `category`: CSAM | CHILD_ABUSE | TRAFFICKING | GROOMING | OTHER
- `page`: 1, 2, 3...
- `limit`: 10, 20, 50...
- `sortBy`: createdAt | incidentDate | riskLevel | priority
- `sortOrder`: ASC | DESC

---

## 8. Dashboard - Update Report Status (Requires JWT)

### Endpoint
```
PATCH http://localhost:3000/api/dashboard/reports/{reportId}/status
```

### cURL Command
```bash
curl -X PATCH http://localhost:3000/api/dashboard/reports/a1b2c3d4-e5f6-7890-abcd-ef1234567890/status \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "status": "UNDER_REVIEW",
    "note": "Case assigned to investigator. Initial review completed."
  }'
```

### Request Body
```json
{
  "status": "VERIFIED",
  "note": "Evidence verified. Case escalated to law enforcement."
}
```

---

## 9. Dashboard - Update Risk Level (Requires JWT)

### cURL Command
```bash
curl -X PATCH http://localhost:3000/api/dashboard/reports/a1b2c3d4-e5f6-7890-abcd-ef1234567890/risk \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "riskLevel": "CRITICAL"
  }'
```

---

## 10. Dashboard - Update Priority (Requires JWT)

### cURL Command
```bash
curl -X PATCH http://localhost:3000/api/dashboard/reports/a1b2c3d4-e5f6-7890-abcd-ef1234567890/priority \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "priority": "P1"
  }'
```

---

## 11. Admin - Create Authority (Requires ADMIN JWT)

### cURL Command
```bash
curl -X POST http://localhost:3000/api/admin/authorities \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "walletAddress": "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
    "role": "AUTHORITY",
    "jurisdiction": "NCPCR"
  }'
```

---

## Complete Test Scenarios

### Scenario 1: Full Report Submission Flow (Ganache Network)

```bash
# 1. Submit report with all fields
curl -X POST http://localhost:3000/api/reports \
  -F "category=CSAM" \
  -F "victimName=Test Victim" \
  -F "victimContact=victim@test.com" \
  -F "incidentDate=2024-01-15" \
  -F "incidentTime=14:30:00" \
  -F "platform=TestPlatform" \
  -F "suspectName=Test Suspect" \
  -F "suspectContact=suspect@test.com" \
  -F "country=TestCountry" \
  -F "matter=This is a test report for Ganache local blockchain testing. All data will be stored on-chain for verification." \
  -F "evidence=@test-image.jpg"

# Save the reportId from response

# 2. Check status
curl -X GET http://localhost:3000/api/reports/{reportId}/status

# 3. Verify on blockchain
curl -X GET http://localhost:3000/api/reports/{reportId}/verify
```

### Scenario 2: Minimal Required Fields Only

```bash
curl -X POST http://localhost:3000/api/reports \
  -F "category=OTHER" \
  -F "incidentDate=2024-01-20" \
  -F "incidentTime=10:00" \
  -F "platform=TestApp" \
  -F "suspectName=Unknown" \
  -F "suspectContact=N/A" \
  -F "country=Unknown" \
  -F "matter=Minimal test report with only required fields."
```

### Scenario 3: Multiple Categories Test

```bash
# CSAM Report
curl -X POST http://localhost:3000/api/reports \
  -F "category=CSAM" \
  -F "incidentDate=2024-01-15" \
  -F "incidentTime=14:00" \
  -F "platform=Platform1" \
  -F "suspectName=Suspect1" \
  -F "suspectContact=contact1" \
  -F "country=Country1" \
  -F "matter=CSAM test report"

# CHILD_ABUSE Report
curl -X POST http://localhost:3000/api/reports \
  -F "category=CHILD_ABUSE" \
  -F "incidentDate=2024-01-16" \
  -F "incidentTime=15:00" \
  -F "platform=Platform2" \
  -F "suspectName=Suspect2" \
  -F "suspectContact=contact2" \
  -F "country=Country2" \
  -F "matter=Child abuse test report"

# TRAFFICKING Report
curl -X POST http://localhost:3000/api/reports \
  -F "category=TRAFFICKING" \
  -F "incidentDate=2024-01-17" \
  -F "incidentTime=16:00" \
  -F "platform=Platform3" \
  -F "suspectName=Suspect3" \
  -F "suspectContact=contact3" \
  -F "country=Country3" \
  -F "matter=Trafficking test report"

# GROOMING Report
curl -X POST http://localhost:3000/api/reports \
  -F "category=GROOMING" \
  -F "incidentDate=2024-01-18" \
  -F "incidentTime=17:00" \
  -F "platform=Platform4" \
  -F "suspectName=Suspect4" \
  -F "suspectContact=contact4" \
  -F "country=Country4" \
  -F "matter=Grooming test report"
```

---

## Postman Collection JSON

Save this as `guardian-api-tests.postman_collection.json`:

```json
{
  "info": {
    "name": "Guardian Backend API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Submit Report - Full Data",
      "request": {
        "method": "POST",
        "header": [],
        "body": {
          "mode": "formdata",
          "formdata": [
            {"key": "category", "value": "CSAM", "type": "text"},
            {"key": "victimName", "value": "Test Victim", "type": "text"},
            {"key": "victimContact", "value": "+1-555-0123", "type": "text"},
            {"key": "incidentDate", "value": "2024-01-15", "type": "text"},
            {"key": "incidentTime", "value": "14:30:00", "type": "text"},
            {"key": "platform", "value": "Facebook", "type": "text"},
            {"key": "suspectName", "value": "Test Suspect", "type": "text"},
            {"key": "suspectContact", "value": "@suspect123", "type": "text"},
            {"key": "country", "value": "United States", "type": "text"},
            {"key": "matter", "value": "Detailed test report for Ganache blockchain", "type": "text"},
            {"key": "evidence", "type": "file", "src": ""}
          ]
        },
        "url": {
          "raw": "http://localhost:3000/api/reports",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["api", "reports"]
        }
      }
    },
    {
      "name": "Check Report Status",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:3000/api/reports/{{reportId}}/status",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["api", "reports", "{{reportId}}", "status"]
        }
      }
    },
    {
      "name": "Verify Report on Blockchain",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:3000/api/reports/{{reportId}}/verify",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["api", "reports", "{{reportId}}", "verify"]
        }
      }
    }
  ]
}
```

---

## Testing Checklist

- [ ] Ganache running on http://127.0.0.1:7545
- [ ] IPFS daemon running
- [ ] PostgreSQL running
- [ ] Smart contract deployed to Ganache
- [ ] Backend server running on port 3000
- [ ] Test report submission with all fields
- [ ] Test report submission with minimal fields
- [ ] Test report submission with evidence file
- [ ] Verify data on blockchain
- [ ] Test authority authentication
- [ ] Test dashboard operations
