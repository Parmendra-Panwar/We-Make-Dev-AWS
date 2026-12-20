# WarmGridLink Frontend API Specification
## React + Redux Frontend Agent Handoff

> Purpose: This document describes the backend API endpoints, request bodies, response shapes, authentication requirements, and frontend integration notes for building the WarmGridLink frontend.
> Backend base path: `/api/v1` (except health check `GET /`)
> Source: API audit and endpoint testing notes supplied by the project owner.
> Important: Some responses in the source are abbreviated with `...` or `[...]`. Those fields are not invented here; confirm their complete schemas from backend code or API documentation before relying on them.

---

## 1. Project Context

WarmGridLink is a geospatial inventory and relief-request system. The API supports:
- Inventory-owner accounts and stock management
- Volunteer accounts and volunteer verification
- Temporary inventory listings by volunteers
- Relief requests that allocate stock from nearby permanent and temporary inventory
- Reservations that can be fulfilled or released
- Inventory transaction history

The supplied audit reports **24/24 API calls passed** against a locally running Express server using an in-memory DynamoDB client shim. This does **not** mean AWS DynamoDB access was verified: the supplied AWS credentials lacked required DynamoDB permissions. Before production deployment, grant the required access to the six DynamoDB tables and their GSIs.

## 2. General API Conventions

- API prefix: `/api/v1`
- Health endpoint: `GET /`
- Requests and responses use JSON unless otherwise stated.
- Authenticated endpoints should send the JWT returned by signup/login in the authorization header. The exact header convention (commonly `Authorization: Bearer <token>`) should be confirmed against backend middleware.
- IDs in path parameters are backend-generated IDs.
- Coordinates use `{ "lat": number, "lon": number }`.
- Dates are ISO 8601 strings.
- Do not expose passwords or password hashes in frontend state, logs, or UI.
- Keep API error handling centralized. The source does not provide exact error response schemas or all error/status codes; inspect backend implementation before building detailed error UI.

## 3. API Endpoint Inventory

| # | Method | Endpoint | Purpose | Auth / Role (expected) |
|---|---|---|---|---|
| 1 | GET | `/` | Health check | Public |
| 2 | POST | `/api/v1/auth/signup` | Register inventory owner or volunteer | Public |
| 3 | POST | `/api/v1/auth/login` | Login | Public |
| 4 | PUT | `/api/v1/auth/profile` | Update current user's profile | Authenticated |
| 5 | PUT | `/api/v1/auth/password` | Change password | Authenticated |
| 6 | GET | `/api/v1/inventory/me` | Get current inventory owner's inventory | Inventory owner |
| 7 | PATCH | `/api/v1/inventory/stock` | Add/remove inventory stock | Inventory owner |
| 8 | PATCH | `/api/v1/inventory/verify-volunteer/:volunteerId` | Verify volunteer | Inventory owner |
| 9 | POST | `/api/v1/temporary-inventory` | Create temporary inventory listing | Verified volunteer (expected) |
| 10 | PATCH | `/api/v1/temporary-inventory/:id` | Update temporary listing | Listing owner (expected) |
| 11 | DELETE | `/api/v1/temporary-inventory/:id` | Delete temporary listing | Listing owner (expected) |
| 12 | POST | `/api/v1/requests` | Create relief request and auto-allocate nearby stock | Volunteer |
| 13 | GET | `/api/v1/requests/me` | Get current user's requests | Authenticated |
| 14 | GET | `/api/v1/requests/:id` | Get request by ID | Authenticated / owner (confirm) |
| 15 | GET | `/api/v1/reservations/request/:requestId` | Get reservations for a request | Authenticated / permitted user (confirm) |
| 16 | PATCH | `/api/v1/reservations/:id/fulfill` | Fulfill reservation | Inventory/volunteer role (confirm) |
| 17 | PATCH | `/api/v1/reservations/:id/release` | Release reservation | Inventory/volunteer role (confirm) |
| 18 | GET | `/api/v1/inventory-transaction` | Get inventory transaction history | Inventory owner (expected) |

**18 unique endpoint patterns are documented in the supplied notes.** The 24 test calls include repeated calls, alternate account/listing data, and separate stock update / reservation actions.

---

## 4. Detailed Endpoint Contracts

### 4.1 Health Check

**GET** `/`

Purpose: Check whether the backend is reachable.

Response `200`:
```json
{
  "message": "WarmGridLink API is live and secure!"
}
```

Frontend usage: Optional status/diagnostic screen or deployment health check.

---

### 4.2 Signup

**POST** `/api/v1/auth/signup`

Purpose: Register an inventory owner or volunteer. The `accountType` selects the account type.

#### Inventory-owner request example
```json
{
  "accountType": "inventory",
  "name": "Bhopal MP Nagar Relief Centre",
  "email": "mpnagar.centre@bhopalrelief.org",
  "password": "Password@123",
  "location": {
    "lat": 23.2332,
    "lon": 77.4343
  },
  "totalStock": 50
}
```

#### Volunteer request example
```json
{
  "accountType": "volunteer",
  "name": "Aarav Sharma",
  "email": "aarav.sharma@bhopal.in",
  "contact": "+91-9826011111",
  "password": "Password@123",
  "location": {
    "lat": 23.2156,
    "lon": 77.4305
  }
}
```

#### Inventory-owner response `201`
```json
{
  "success": true,
  "message": "Account created successfully",
  "token": "<jwt>",
  "user": {
    "id": "<user-id>",
    "email": "mpnagar.centre@bhopalrelief.org",
    "accountType": "inventory"
  }
}
```

#### Volunteer response `201`
```json
{
  "success": true,
  "message": "Account created successfully",
  "token": "<jwt>",
  "user": {
    "id": "<user-id>",
    "email": "aarav.sharma@bhopal.in",
    "accountType": "volunteer",
    "verificationStatus": "pending"
  }
}
```

Frontend notes:
- Provide separate registration fields/forms for inventory and volunteer accounts.
- Inventory signup includes `totalStock`; volunteer signup includes `contact`.
- Location is required in the supplied implementation notes and grid ID is calculated automatically by the backend.
- Store the returned token and account information according to the app's auth strategy.

---

### 4.3 Login

**POST** `/api/v1/auth/login`

Request:
```json
{
  "accountType": "volunteer",
  "email": "aarav.sharma@bhopal.in",
  "password": "Password@123"
}
```

Response `200`:
```json
{
  "success": true,
  "token": "<jwt>",
  "user": {
    "id": "<user-id>",
    "email": "aarav.sharma@bhopal.in",
    "accountType": "volunteer",
    "verificationStatus": "pending"
  }
}
```

Frontend notes:
- `accountType` is part of the request; include it in the login UI or derive it from the selected login flow.
- The user response differs by account type / verification state; avoid assuming every user has `verificationStatus`.

---

### 4.4 Update Profile

**PUT** `/api/v1/auth/profile`

Purpose: Update current user's profile.

Request example:
```json
{
  "name": "Aarav Sharma (Bhopal)",
  "location": {
    "lat": 23.216,
    "lon": 77.431
  }
}
```

Response `200`:
```json
{
  "success": true,
  "message": "Profile updated",
  "user": {
    "name": "Aarav Sharma (Bhopal)",
    "email": "aarav.sharma@bhopal.in",
    "contact": "+91-9826011111",
    "location": {
      "lat": 23.216,
      "lon": 77.431
    },
    "gridId": "23.2_77.4",
    "verificationStatus": "pending",
    "volunteerId": "<user-id>",
    "createdAt": "2026-12-20T11:05:06.652Z"
  }
}
```

Frontend notes:
- Example is a volunteer profile; inventory-owner profile response may differ.
- Only send fields the user intends to update.
- The response omits password hash.

---

### 4.5 Update Password

**PUT** `/api/v1/auth/password`

Request:
```json
{
  "currentPassword": "Password@123",
  "newPassword": "NewPassword@123"
}
```

Response `200`:
```json
{
  "success": true,
  "message": "Password updated successfully"
}
```

Frontend notes: Use password inputs, client-side confirmation if desired, and clear sensitive fields after submission.

---

### 4.6 Get My Inventory

**GET** `/api/v1/inventory/me`

Purpose: Fetch the logged-in inventory owner's stock record.

Response `200`:
```json
{
  "success": true,
  "inventory": {
    "ownerId": "<owner-id>",
    "name": "Bhopal MP Nagar Relief Centre",
    "email": "mpnagar.centre@bhopalrelief.org",
    "location": {
      "lat": 23.2332,
      "lon": 77.4343
    },
    "gridId": "23.2_77.4",
    "totalStock": 50,
    "availableStock": 50,
    "reservedStock": 0,
    "inventoryId": "<inventory-id>",
    "createdAt": "2026-12-20T11:05:05.995Z"
  }
}
```

Frontend notes:
- Display total, available, and reserved stock distinctly.
- This endpoint is for inventory-owner data; do not assume volunteers have an inventory record here.

---

### 4.7 Update Inventory Stock

**PATCH** `/api/v1/inventory/stock`

Purpose: Add or remove stock from the current inventory.

#### Add stock request
```json
{
  "quantity": 20,
  "transactionType": "STOCK_ADDED"
}
```

Response `200`:
```json
{
  "success": true,
  "message": "Inventory stock updated successfully.",
  "inventory": {
    "totalStock": 70,
    "availableStock": 70,
    "reservedStock": 0
  },
  "transaction": {
    "transactionId": "<transaction-id>",
    "inventoryId": "<inventory-id>",
    "transactionType": "STOCK_ADDED",
    "quantity": 20,
    "requestId": null,
    "timestamp": "2026-12-20T11:05:08.013Z"
  }
}
```

#### Remove stock request
```json
{
  "quantity": 10,
  "transactionType": "STOCK_REMOVED"
}
```

Response shape is the same; example resulting inventory:
```json
{
  "totalStock": 60,
  "availableStock": 60,
  "reservedStock": 0
}
```

Frontend notes:
- Allowed transaction types demonstrated: `STOCK_ADDED`, `STOCK_REMOVED`.
- Validate quantity as a positive number in the UI; backend validation remains authoritative.
- Refresh inventory and transaction history after a successful mutation if needed.

---

### 4.8 Verify Volunteer

**PATCH** `/api/v1/inventory/verify-volunteer/:volunteerId`

Purpose: Inventory owner verifies a volunteer before they can list temporary inventory.

Path parameter: `volunteerId`

Request:
```json
{
  "status": "verified"
}
```

Response `200`:
```json
{
  "success": true,
  "message": "Volunteer verified successfully.",
  "volunteer": {
    "name": "Aarav Sharma (Bhopal)",
    "email": "aarav.sharma@bhopal.in",
    "contact": "+91-9826011111",
    "location": {
      "lat": 23.216,
      "lon": 77.431
    },
    "gridId": "23.2_77.4",
    "verificationStatus": "verified",
    "volunteerId": "<volunteer-id>",
    "createdAt": "2026-12-20T11:05:06.652Z",
    "verifiedBy": "<inventory-owner-id>",
    "verifiedAt": "2026-12-20T11:05:08.020Z"
  }
}
```

Frontend notes:
- Show verification status clearly (`pending` / `verified` as seen in the examples).
- Only inventory owners should see/use the verification action, subject to backend authorization.

---

### 4.9 Create Temporary Inventory Listing

**POST** `/api/v1/temporary-inventory`

Purpose: A volunteer lists temporary stock available at a location. Source notes indicate volunteer verification is required before listing.

Request:
```json
{
  "quantity": 8,
  "location": {
    "lat": 23.1765,
    "lon": 77.4189
  },
  "expiryDate": "2026-12-27T11:05:08.021Z"
}
```

Response `201`:
```json
{
  "success": true,
  "message": "Temporary inventory listed successfully",
  "listing": {
    "volunteerId": "<volunteer-id>",
    "quantity": 8,
    "availableStock": 8,
    "reservedStock": 0,
    "location": {
      "lat": 23.1765,
      "lon": 77.4189
    },
    "gridId": "23.2_77.4",
    "expiryDate": "2026-12-27T11:05:08.021Z",
    "status": "available",
    "temporaryInventoryId": "<temporary-inventory-id>",
    "createdAt": "2026-12-20T11:05:08.024Z"
  }
}
```

Frontend notes:
- Include quantity, location, and expiry date/time.
- Display available and reserved quantities and listing status.
- Exact listing status values beyond `available` are not provided in the source.

---

### 4.10 Update Temporary Inventory Listing

**PATCH** `/api/v1/temporary-inventory/:id`

Path parameter: listing ID (`temporaryInventoryId`)

Request:
```json
{
  "quantity": 10
}
```

Response `200`:
```json
{
  "success": true,
  "message": "Temporary inventory updated",
  "listing": {
    "volunteerId": "<volunteer-id>",
    "quantity": 10,
    "availableStock": 10,
    "reservedStock": 0,
    "location": {
      "lat": 23.1765,
      "lon": 77.4189
    },
    "gridId": "23.2_77.4",
    "expiryDate": "2026-12-27T11:05:08.021Z",
    "status": "available",
    "temporaryInventoryId": "<temporary-inventory-id>",
    "createdAt": "2026-12-20T11:05:08.024Z"
  }
}
```

Frontend notes: Source only demonstrates changing `quantity`; confirm which other fields the backend permits updating.

---

### 4.11 Delete Temporary Inventory Listing

**DELETE** `/api/v1/temporary-inventory/:id`

Path parameter: listing ID.

Response `200`:
```json
{
  "success": true,
  "message": "Temporary inventory deleted successfully."
}
```

Frontend notes: Use a confirmation prompt before deletion; refresh the listings view after success.

---

### 4.12 Create Relief Request (Automatic Allocation / Fallback)

**POST** `/api/v1/requests`

Purpose: Create a relief request and automatically reserve nearby permanent and temporary stock based on location and maximum distance. The supplied example demonstrates fallback across multiple inventory sources.

Request:
```json
{
  "requestedQuantity": 78,
  "location": {
    "lat": 23.2389,
    "lon": 77.3991
  },
  "maxDistanceKm": 15
}
```

Response `201` (representative; reservations are abbreviated in the source):
```json
{
  "success": true,
  "message": "Request processed successfully.",
  "request": {
    "volunteerId": "<volunteer-id>",
    "requestedQuantity": 78,
    "fulfilledQuantity": 0,
    "reservedQuantity": 78,
    "location": {
      "lat": 23.2389,
      "lon": 77.3991
    },
    "gridId": "23.2_77.4",
    "status": "reserved",
    "maxDistanceKm": 15,
    "createdAt": "2026-12-20T11:05:08.038Z",
    "requestId": "<request-id>",
    "updatedAt": "2026-12-20T11:05:08.042Z"
  },
  "reservations": [
    "... full reservation objects omitted in supplied source ..."
  ],
  "allocation": {
    "requestedQuantity": 78,
    "reservedQuantity": 78,
    "remainingQuantity": 0
  }
}
```

Source example allocation: 60 units from MP Nagar permanent inventory + 15 from Habibganj permanent inventory + 3 from Kolar Road temporary inventory.

Frontend notes:
- Show requested, reserved, fulfilled, and remaining quantities separately.
- Handle partial allocation: the source request lifecycle includes `partially_reserved` and `unfulfilled`.
- Do not assume `remainingQuantity` is always zero.
- Backend search uses expanding-ring geospatial lookup with a 1.3x buffer, parallel permanent and temporary lookup, and distance-first sorting (per supplied audit summary).

---

### 4.13 Get My Requests

**GET** `/api/v1/requests/me`

Purpose: Get requests associated with the current user.

Response `200`:
```json
{
  "success": true,
  "count": 1,
  "requests": [
    {
      "volunteerId": "<volunteer-id>",
      "requestedQuantity": 78,
      "fulfilledQuantity": 0,
      "reservedQuantity": 78,
      "location": {
        "lat": 23.2389,
        "lon": 77.3991
      },
      "gridId": "23.2_77.4",
      "status": "reserved",
      "maxDistanceKm": 15,
      "createdAt": "2026-12-20T11:05:08.038Z",
      "requestId": "<request-id>",
      "updatedAt": "2026-12-20T11:05:08.042Z"
    }
  ]
}
```

Frontend notes: Use `count` and `requests`; support an empty array for users with no requests.

---

### 4.14 Get Request by ID

**GET** `/api/v1/requests/:id`

Path parameter: `requestId`

Response `200`:
```json
{
  "success": true,
  "request": {
    "volunteerId": "<volunteer-id>",
    "requestedQuantity": 78,
    "fulfilledQuantity": 0,
    "reservedQuantity": 78,
    "location": {
      "lat": 23.2389,
      "lon": 77.3991
    },
    "gridId": "23.2_77.4",
    "status": "reserved",
    "maxDistanceKm": 15,
    "createdAt": "2026-12-20T11:05:08.038Z",
    "requestId": "<request-id>",
    "updatedAt": "2026-12-20T11:05:08.042Z"
  }
}
```

Frontend notes: This endpoint can power a request detail page. Confirm authorization/ownership rules in backend before exposing arbitrary ID lookup.

---

### 4.15 Get Reservations for a Request

**GET** `/api/v1/reservations/request/:requestId`

Path parameter: `requestId`

Response `200` (source provides partial object details only):
```json
{
  "success": true,
  "count": 3,
  "reservations": [
    {
      "reservationId": "<reservation-id>",
      "inventoryType": "permanent",
      "quantity": 60,
      "status": "reserved"
    },
    {
      "reservationId": "<reservation-id>",
      "inventoryType": "permanent",
      "quantity": 15,
      "status": "reserved"
    },
    {
      "reservationId": "<reservation-id>",
      "inventoryType": "temporary",
      "quantity": 3,
      "status": "reserved"
    }
  ]
}
```

Frontend notes:
- Reservation object fields are incomplete in the source. Use the listed fields only until the full schema is confirmed.
- `inventoryType` examples: `permanent`, `temporary`.
- `status` example: `reserved`.

---

### 4.16 Fulfill Reservation

**PATCH** `/api/v1/reservations/:id/fulfill`

Path parameter: reservation ID.

Response `200` (no request body shown in source):
```json
{
  "success": true,
  "message": "Reservation fulfilled successfully.",
  "reservationId": "<reservation-id>",
  "fulfilledQuantity": 60,
  "requestStatus": "partially_fulfilled"
}
```

Frontend notes:
- The source demonstrates fulfillment of permanent and temporary inventory reservations.
- Confirm whether this endpoint accepts a request body; none was documented in the supplied test notes.
- Update request/reservation status after successful fulfillment.

---

### 4.17 Release Reservation

**PATCH** `/api/v1/reservations/:id/release`

Path parameter: reservation ID.

Response `200`:
```json
{
  "success": true,
  "message": "Reservation released successfully.",
  "reservationId": "<reservation-id>",
  "releasedQuantity": 15,
  "requestStatus": "partially_fulfilled"
}
```

Frontend notes:
- Confirm role and business rules for releasing reservations.
- The source does not show a request body.

---

### 4.18 Get Inventory Transactions

**GET** `/api/v1/inventory-transaction`

Purpose: Retrieve stock transaction history for an inventory.

Response `200` (transaction objects are abbreviated in source):
```json
{
  "success": true,
  "count": 4,
  "transactions": [
    {
      "transactionType": "STOCK_FULFILLED",
      "quantity": 60
    },
    {
      "transactionType": "STOCK_RESERVED",
      "quantity": 60
    },
    {
      "transactionType": "STOCK_REMOVED",
      "quantity": 10
    },
    {
      "transactionType": "STOCK_ADDED",
      "quantity": 20
    }
  ]
}
```

Frontend notes:
- Full transaction fields are not available in the supplied excerpt; the stock update response does show `transactionId`, `inventoryId`, `transactionType`, `quantity`, `requestId`, and `timestamp`.
- Display transaction type, quantity, and timestamp when available.

---

## 5. Request / Inventory / Reservation Statuses

### Request lifecycle states explicitly reported in the source
- `searching`
- `reserved`
- `partially_reserved`
- `partially_fulfilled`
- `fulfilled`
- `unfulfilled`

Do **not** implement `created`, `cancelled`, or `expired` request states based on the supplied notes; the audit says these were unimplemented claims removed from README.

### Other observed values
- Volunteer `verificationStatus`: `pending`, `verified`
- Temporary listing `status`: `available`
- Reservation `status`: `reserved`
- Inventory transaction types: `STOCK_ADDED`, `STOCK_REMOVED`, `STOCK_RESERVED`, `STOCK_FULFILLED`
- Inventory types in reservations: `permanent`, `temporary`

The full allowed enums and transitions should be confirmed from backend code.

---

## 6. Frontend Screens / API Mapping (Suggested)

This is a UI planning suggestion, not a backend endpoint contract.

| Screen / Feature | APIs |
|---|---|
| Backend status | `GET /` |
| Signup | `POST /api/v1/auth/signup` |
| Login | `POST /api/v1/auth/login` |
| Profile settings | `PUT /api/v1/auth/profile`, `PUT /api/v1/auth/password` |
| Inventory-owner dashboard | `GET /api/v1/inventory/me` |
| Stock management | `PATCH /api/v1/inventory/stock`, `GET /api/v1/inventory-transaction` |
| Volunteer verification | `PATCH /api/v1/inventory/verify-volunteer/:volunteerId` (volunteer list/search endpoint is not included in the supplied notes) |
| Temporary listing management | `POST`, `PATCH`, `DELETE /api/v1/temporary-inventory` routes |
| Relief request creation | `POST /api/v1/requests` |
| My requests / request detail | `GET /api/v1/requests/me`, `GET /api/v1/requests/:id` |
| Request reservation details | `GET /api/v1/reservations/request/:requestId` |
| Reservation actions | `PATCH /api/v1/reservations/:id/fulfill`, `PATCH /api/v1/reservations/:id/release` |

---

## 7. Important Missing Details to Confirm Before / During Frontend Development

These are not specified in the supplied API test notes; do not invent them in API calls:
1. Exact authentication header format and JWT expiry/refresh behavior.
2. Full error response body structure and validation error format.
3. Full reservation response object fields.
4. Full inventory transaction object fields and ordering/pagination.
5. Whether there is an endpoint to list/search volunteers for the inventory owner's verification dashboard.
6. Whether there is an endpoint to list a volunteer's own temporary inventory listings.
7. Whether there is an endpoint to discover nearby inventory directly (the supplied notes describe discovery as part of request creation, not a separate endpoint).
8. Whether request/reservation endpoints support pagination, filtering, or sorting.
9. Allowed update fields for profile and temporary inventory listing.
10. Authorization rules for request lookup, reservation lookup, fulfillment, release, and transaction history.
11. Whether fulfill/release accept request bodies.
12. Complete role-specific profile response schemas and all enum values/transitions.

## 8. Implementation Guidance for the AI Frontend Agent

- Build the frontend against the endpoint contracts in this document; do not make up endpoints or request fields.
- Treat examples as illustrative test data, not production defaults or hardcoded user data.
- Use role-aware UI for `inventory` and `volunteer` accounts.
- Use JWT authentication consistently on protected routes, following the backend's actual middleware contract.
- Handle loading, success, empty, and error states for every API-backed screen.
- After successful mutations, update or refetch affected data so dashboards do not show stale stock/request/reservation information.
- Keep API base URL configurable by environment variable; do not hardcode local test port `8099`.
- Keep types for API request/response payloads centralized and mark uncertain/incomplete fields as optional until confirmed.
- Do not assume all operations succeed or that requested quantity is always fully reserved.
- Avoid exposing password data or JWT in visible UI/logs.
- If an endpoint's response is abbreviated here, inspect the backend controller/model or ask for the full response rather than guessing missing properties.

## 9. Test / Environment Caveat

The supplied audit reports 24/24 endpoint calls passed using a local Express server and an in-memory DynamoDB shim. Direct AWS DynamoDB operations failed due to missing permissions (`CreateTable`, `ListTables`, `Scan`, `Query`). Frontend development can use a running backend/API mock, but AWS-backed production readiness is not established by those local tests.

