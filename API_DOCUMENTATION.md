# Zorvyn API Documentation

## Base URL
```
http://localhost:5001/api
```

---

## Authentication
Most endpoints require a JWT Bearer token passed in the Authorization header:
```
Authorization: Bearer <token>
```

---

## User Endpoints

### 1. User Login
**Endpoint:** `POST /user/login`

**Authentication:** Not required

**Request Body:**
```json
{
    "email": "admin@test.com",
    "password": "password123"
}
```

**Response:** JWT token for authenticated requests

---

### 2. User Signup (Register)
**Endpoint:** `POST /user/register`

**Authentication:** Not required

**Request Body:**
```json
{
    "name": "Test User",
    "email": "user2@test.com",
    "password": "password123"
}
```

---

### 3. Get All Users
**Endpoint:** `GET /user`

**Authentication:** Required (Admin role)

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| pageSize | integer | Number of records per page |
| page | integer | Page number |

**Example:** `GET /user?pageSize=5&page=1`

---

### 4. Get User Profile
**Endpoint:** `GET /user/profile`

**Authentication:** Required

**Description:** Get the profile of the currently authenticated user

---

### 5. Get User By ID
**Endpoint:** `GET /user/:id`

**Authentication:** Required (Admin role)

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | User ID |

**Example:** `GET /user/69ce4eb1d35ed72bcaa13197`

---

### 6. Update Profile
**Endpoint:** `PUT /user/profile`

**Authentication:** Required

**Request Body:**
```json
{
    "name": "Admin User"
}
```

---

### 7. Delete User
**Endpoint:** `DELETE /user/profile`

**Authentication:** Required

**Request Body:**
```json
{
    "_id": "69ce52df1633026e6eee226a"
}
```

---

## Finance Endpoints

### 1. Create Finance
**Endpoint:** `POST /finance/create`

**Authentication:** Required

**Request Body:**
```json
{
    "amount": 200,
    "type": "expense",
    "category": "entertainment",
    "notes": "Groceries",
    "date": "2026-04-01"
}
```

**Fields:**
| Field | Type | Description |
|-------|------|-------------|
| amount | number | Transaction amount |
| type | string | "expense" or "income" |
| category | string | Transaction category |
| notes | string | Optional notes |
| date | string | Transaction date (YYYY-MM-DD) |

---

### 2. Get All Finances
**Endpoint:** `GET /finance`

**Authentication:** Required

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| type | string | Filter by type (expense/income) |
| minAmount | number | Minimum amount filter |
| maxAmount | number | Maximum amount filter |
| startDate | string | Start date filter (YYYY-MM-DD) |
| endDate | string | End date filter (YYYY-MM-DD) |
| pageSize | integer | Number of records per page |

**Example:** `GET /finance?type=expense&maxAmount=300&endDate=2026-01-24&pageSize=10`

---

### 3. Finance Summary
**Endpoint:** `GET /finance/summary`

**Authentication:** Required

**Description:** Get a summary of all finances (totals, counts, etc.)

---

### 4. Get Finance By ID
**Endpoint:** `GET /finance/:id`

**Authentication:** Required (Admin role)

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Finance record ID |

**Example:** `GET /finance/69cd8481c1bd8468e58a6a6e`

---

### 5. Update Finance By ID
**Endpoint:** `PUT /finance/:id`

**Authentication:** Required (Admin role)

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Finance record ID |

**Request Body:**
```json
{
    "amount": 500
}
```

---

### 6. Delete Finance By ID
**Endpoint:** `DELETE /finance/:id`

**Authentication:** Required (Admin role)

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Finance record ID |

**Example:** `DELETE /finance/69cd8481c1bd8468e58a6ac1`

---

### 7. Restore Deleted Finance
**Endpoint:** `POST /finance/:id/recover`

**Authentication:** Required (Admin role)

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Finance record ID |

**Example:** `POST /finance/69cd8481c1bd8468e58a6ac1/recover`

---

## Error Handling

All endpoints may return the following error responses:
- `400 Bad Request` - Invalid parameters or request body
- `401 Unauthorized` - Missing or invalid authentication token
- `403 Forbidden` - Insufficient permissions (Admin-only endpoints)
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Notes

- Admin endpoints are marked with **(ADMIN)** and require admin role
- All timestamps should be in ISO 8601 format (YYYY-MM-DD or ISO 8601 datetime)
- Pagination defaults to page 1 if not specified
- All responses use JSON format
