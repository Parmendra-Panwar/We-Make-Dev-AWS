import "dotenv/config";
import {
  CreateTableCommand,
  DynamoDBClient,
} from "@aws-sdk/client-dynamodb";

import { TABLES } from "../config/tables.js";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION,
});

const createTable = async (name, partitionKey, indexes = [], sortKey = null) => {
  const keys = [
    { AttributeName: partitionKey, KeyType: "HASH" },
    ...(sortKey ? [{ AttributeName: sortKey, KeyType: "RANGE" }] : []),
  ];

  const attributes = new Set([
    partitionKey,
    ...(sortKey ? [sortKey] : []),
  ]);

  indexes.forEach((index) => {
    attributes.add(index.partitionKey);
    if (index.sortKey) attributes.add(index.sortKey);
  });

  const params = {
    TableName: name,
    AttributeDefinitions: [...attributes].map((key) => ({
      AttributeName: key,
      AttributeType: "S",
    })),
    KeySchema: keys,
    BillingMode: "PAY_PER_REQUEST",
  };

  if (indexes.length) {
    params.GlobalSecondaryIndexes = indexes.map((index) => ({
      IndexName: index.name,
      KeySchema: [
        { AttributeName: index.partitionKey, KeyType: "HASH" },
        ...(index.sortKey
          ? [{ AttributeName: index.sortKey, KeyType: "RANGE" }]
          : []),
      ],
      Projection: { ProjectionType: "ALL" },
    }));
  }

  try {
    await client.send(new CreateTableCommand(params));
    console.log(`Created: ${name}`);
  } catch (error) {
    if (error.name === "ResourceInUseException") {
      console.log(`Already exists: ${name}`);
    } else {
      throw error;
    }
  }
};

const createAllTables = async () => {
  await createTable(TABLES.VOLUNTEERS, "volunteerId", [
    { name: "email-index", partitionKey: "email" },
  ]);

  await createTable(TABLES.INVENTORY, "inventoryId", [
    { name: "email-index", partitionKey: "email" },
    { name: "gridId-index", partitionKey: "gridId" },
    { name: "ownerId-index", partitionKey: "ownerId" },
  ]);

  await createTable(TABLES.TEMPORARY_INVENTORY, "temporaryInventoryId", [
    { name: "gridId-index", partitionKey: "gridId" },
    { name: "volunteerId-index", partitionKey: "volunteerId" },
  ]);

  await createTable(TABLES.REQUESTS, "requestId", [
    {
      name: "volunteerId-createdAt-index",
      partitionKey: "volunteerId",
      sortKey: "createdAt",
    },
  ]);

  await createTable(TABLES.RESERVATIONS, "reservationId", [
    { name: "requestId-index", partitionKey: "requestId" },
    {
      name: "inventoryId-status-index",
      partitionKey: "inventoryId",
      sortKey: "status",
    },
  ]);

  await createTable(TABLES.INVENTORY_TRANSACTIONS, "transactionId", [
    {
      name: "inventoryId-timestamp-index",
      partitionKey: "inventoryId",
      sortKey: "timestamp",
    },
    { name: "requestId-index", partitionKey: "requestId" },
  ]);

  console.log("All tables created successfully!");
};

createAllTables().catch((error) => {
  console.error("Table creation failed:", error);
  process.exit(1);
});
