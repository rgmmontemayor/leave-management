import { APIGatewayProxyHandler } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { buildResponse } from "../shared/response";

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const leaveId = event.pathParameters?.id;
    const createdAt = event.queryStringParameters?.createdAt;

    if (!leaveId || !createdAt) {
      return buildResponse(400, {
        message: "leaveId and createdAt are required",
      });
    }

    const now = new Date().toISOString();

    await ddb.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: {
          PK: `leave#${leaveId}`,
          SK: `createdAt#${createdAt}`,
        },
        UpdateExpression: "SET #status = :cancelled, updatedAt = :now",
        ConditionExpression: "attribute_exists(PK) AND #status = :approved",
        ExpressionAttributeNames: {
          "#status": "status",
        },
        ExpressionAttributeValues: {
          ":cancelled": "CANCELLED",
          ":approved": "APPROVED",
          ":now": now,
        },
      })
    );

    return buildResponse(200, {
      message: "Leave cancelled successfully",
    });
  } catch (error: any) {
    if (error.name === "ConditionalCheckFailedException") {
      return buildResponse(409, {
        message:
          "Leave cannot be cancelled. It must exist and be in PENDING status.",
      });
    }

    console.error("Cancel Leave Error:", error);
    return buildResponse(500, {
      message: "Internal server error",
    });
  }
};