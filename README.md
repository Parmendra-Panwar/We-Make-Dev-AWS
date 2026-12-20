# Winter Relief Distribution Network

### 1. User Types
- **Volunteer:** Can request items, list extra items and track requests.
- **Inventory Owner:** Manages a collection centre, its stock and verifies volunteer registrations.

### 2. Core Models
1. **Volunteer:** Name, contact, location, verification status.
2. **Inventory:** Owner, fixed location (lat/lon), gridId, totalStock, availableStock, reservedStock.
3. **TemporaryInventory:** Volunteer, quantity, lat/lon, gridId, expiryDate, availableStock, status, reservedStock.
4. **Request:** Volunteer, requestedQuantity, location, status, fulfilledQuantity, reservedQuantity, gridId, maxDistanceKm.
5. **Reservation:** RequestId, inventoryId, quantity, expiryTime, status.
6. **InventoryTransaction:** InventoryId, transactionType, quantity, requestId, timestamp.

`create table : node scripts/createTables.js`

### 3. Geospatial Inventory Discovery
- Generate gridId using latitude and longitude.
- Search the current grid and its 8 neighbouring grids.
- Fetch nearby permanent and temporary inventories.
- Apply Haversine distance calculation.
- Sort eligible inventories by distance and available quantity.

### 4. Main Feature: Automatic Collection Fallback
1. Volunteer creates a request with item quantity and location.
2. Find nearby eligible inventories.
3. Sort inventories by distance.
4. Reserve available stock from the nearest inventory.
5. If the inventory cannot fulfil the complete request, automatically search the next inventory for the remaining quantity.
6. Continue until the request is fulfilled or no eligible stock remains.
7. If permanent inventories are insufficient, search temporary inventories listed by nearby volunteers.
8. If stock is still insufficient, mark the request as partially fulfilled or unfulfilled.

### 5. Temporary Inventory Sharing
- Volunteers can list their extra items.
- Set available quantity, location and expiry date.
- Other volunteers' requests can automatically discover these listings.
- Expired listings must not be considered for allocation.

### 6. Inventory Reliability
- Maintain an inventory transaction ledger for every stock movement.
- Use atomic conditional database updates to prevent overselling.
- Temporary reservations must have an expiry time.
- Release stock automatically when a reservation expires or gets cancelled.
- Prevent duplicate processing using request/reservation IDs.

### 7. Request Lifecycle
Created → Searching → Partially Fulfilled → Fulfilled

Alternative states: Unfulfilled, Cancelled, Expired.

### 8. AWS Integration
- API Gateway + Lambda: Backend APIs.
- DynamoDB: Inventory, requests, reservations and transactions.
- EventBridge: Scheduled reservation expiry and cleanup.
- SNS: Notify volunteers and inventory owners about requests and allocation updates.
- S3: Optional delivery proof storage.