import { randomUUID } from "node:crypto";
import {
  PutCommand,
  GetCommand,
  UpdateCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";

import connectDB from "../config/db.js";

const db = connectDB();

export const createModel = (tableName, primaryKey) => ({
  async create(data) {
    const item = {
      ...data,
      [primaryKey]: data[primaryKey] || randomUUID(),
      createdAt: new Date().toISOString(),
    };

    await db.send(new PutCommand({
      TableName: tableName,
      Item: item,
      ConditionExpression: "attribute_not_exists(#pk)",
      ExpressionAttributeNames: {
        "#pk": primaryKey,
      },
    }));

    return item;
  },

  async findById(id) {
    const result = await db.send(new GetCommand({
      TableName: tableName,
      Key: { [primaryKey]: id },
    }));

    return result.Item || null;
  },

  async findByIndex(indexName, keyName, value) {
    const items = [];
    let lastEvaluatedKey;

    do {
      const result = await db.send(new QueryCommand({
        TableName: tableName,
        IndexName: indexName,
        KeyConditionExpression: "#key = :value",
        ExpressionAttributeNames: {
          "#key": keyName,
        },
        ExpressionAttributeValues: {
          ":value": value,
        },
        ExclusiveStartKey: lastEvaluatedKey,
      }));

      items.push(...(result.Items || []));
      lastEvaluatedKey = result.LastEvaluatedKey;

    } while (lastEvaluatedKey);

    return items;
  },

  async update(id, updates) {
    const fields = Object.entries(updates)
      .filter(([key]) => key !== primaryKey && key !== "createdAt");

    if (!fields.length) {
      throw new Error("No valid fields to update");
    }

    const names = { "#pk": primaryKey };
    const values = {};
    const expressions = [];

    fields.forEach(([key, value], index) => {
      names[`#f${index}`] = key;
      values[`:v${index}`] = value;
      expressions.push(`#f${index} = :v${index}`);
    });

    const result = await db.send(new UpdateCommand({
      TableName: tableName,
      Key: { [primaryKey]: id },
      UpdateExpression: `SET ${expressions.join(", ")}`,
      ConditionExpression: "attribute_exists(#pk)",
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
      ReturnValues: "ALL_NEW",
    }));

    return result.Attributes;
  },
});
