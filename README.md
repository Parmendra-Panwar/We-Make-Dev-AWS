# Winter Relief Distribution Network (WarmGridLink)

### 1. User Types
- **Volunteer:** Can sign up, update profile/password, create relief requests, list/update/delete extra (temporary) items, view reservations for their requests, release reservations, and track requests.
- **Inventory Owner:** Manages a collection centre, adjusts its stock (`STOCK_ADDED` / `STOCK_REMOVED`), views inventory transaction history, verifies volunteer registrations, and fulfills/releases reservations.

### 2. Core Models
1. **Volunteer:** `volunteerId`, `name`, `email`, `contact`, `passwordHash`, `location` (`lat`, `lon`), `gridId`, `verificationStatus`, `createdAt`.
2. **Inventory:** `inventoryId`, `ownerId`, `name`, `email`, `passwordHash`, `location` (`lat`, `lon`), `gridId`, `totalStock`, `availableStock`, `reservedStock`, `createdAt`.
3. **TemporaryInventory:** `temporaryInventoryId`, `volunteerId`, `quantity`, `availableStock`, `reservedStock`, `location`, `gridId`, `expiryDate`, `status`, `createdAt`.
4. **Request:** `requestId`, `volunteerId`, `requestedQuantity`, `fulfilledQuantity`, `reservedQuantity`, `location`, `gridId`, `status`, `maxDistanceKm`, `createdAt`, `updatedAt`.
5. **Reservation:** `reservationId`, `requestId`, `inventoryId`, `inventoryType`, `quantity`, `expiryTime`, `status`, `createdAt`.
6. **InventoryTransaction:** `transactionId`, `inventoryId`, `inventoryType`, `transactionType`, `quantity`, `requestId`, `reservationId`, `timestamp`.

Create tables: `node scripts/createTables.js`

### 3. Geospatial Inventory Discovery
- Generate `gridId` using latitude and longitude (`0.1°` grid cells).
- Search expanding grid rings (ring 0 = current grid, ring 1 = 8 neighbouring grids, ring 2 = 16 grids, etc.) within `maxDistanceKm`, stopping early once buffered stock (`1.3x` requested quantity) is found.
- Fetch nearby permanent and temporary inventories in parallel.
- Apply Haversine distance calculation and filter by `maxDistanceKm`.
- Sort eligible inventories by distance (nearest first) and available stock (highest first).

### 4. Main Feature: Automatic Collection Fallback
1. Volunteer creates a request with `requestedQuantity`, `location`, and `maxDistanceKm`.
2. Find nearby eligible permanent and temporary inventories.
3. Sort eligible inventories by distance.
4. Atomically reserve available stock from the nearest inventory.
5. If that inventory cannot fulfill the complete request, automatically continue to the next nearest inventory for the remaining quantity.
6. Continue until the request is fully reserved or no eligible stock remains.
7. If stock is still insufficient, mark the request as `partially_reserved` or `unfulfilled`.

### 5. Temporary Inventory Sharing
- Verified volunteers can list, update, and delete their extra items.
- Set quantity, location, and future expiry date.
- Other volunteers' requests automatically discover active, non-expired listings.
- Expired listings are excluded from allocation and cleaned up daily at 2:00 AM IST (`node-cron`).

### 6. Inventory Reliability
- Maintain an inventory transaction ledger (`InventoryTransactions`) for every stock movement (`STOCK_ADDED`, `STOCK_REMOVED`, `STOCK_RESERVED`, `STOCK_FULFILLED`, `STOCK_RELEASED`).
- Use atomic DynamoDB `TransactWriteCommand` conditional updates to prevent overselling.
- Reservations have a 30-minute expiry time (`expiryTime`).
- Expired reservations are rejected on fulfillment and can be released back to available stock via the release endpoint.
- Prevent duplicate processing using conditional status checks and unique IDs.

### 7. Request Lifecycle
`searching` → `reserved` / `partially_reserved` → `partially_fulfilled` → `fulfilled`

Alternative state: `unfulfilled`.

### 8. AWS Integration
- **DynamoDB:** `Volunteers`, `Inventory`, `TemporaryInventory`, `Requests`, `Reservations`, and `InventoryTransactions` tables.

### 9. API Endpoints (`/api/v1`)
- **Auth (`/auth`):** `POST /signup`, `POST /login`, `PUT /profile`, `PUT /password`
- **Inventory (`/inventory`):** `GET /me`, `PATCH /stock`, `PATCH /verify-volunteer/:volunteerId`
- **Temporary Inventory (`/temporary-inventory`):** `POST /`, `PATCH /:id`, `DELETE /:id`
- **Requests (`/requests`):** `POST /`, `GET /me`, `GET /:id`
- **Reservations (`/reservations`):** `GET /request/:requestId`, `PATCH /:id/fulfill`, `PATCH /:id/release`
- **Transactions (`/inventory-transaction`):** `GET /`
