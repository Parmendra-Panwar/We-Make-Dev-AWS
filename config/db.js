
import "dotenv/config";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const region = process.env.AWS_REGION;

if (!region) {
  throw new Error("AWS_REGION is missing in environment variables");
}

// Low-level DynamoDB client
const client = new DynamoDBClient({
  region,
});

// Document client: works with normal JavaScript objects
const db = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
});

const connectDB = () => {
  console.log(`DynamoDB client initialized in ${region}`);
  return db;
};

export default connectDB;
