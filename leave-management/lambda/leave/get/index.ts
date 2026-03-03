import { APIGatewayProxyHandler } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { buildResponse } from "../shared/response";

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const leaveId = event.pathParameters?.id;

    if (!leaveId) {
      return buildResponse(400, {
        message: "leaveId is required",
      });
    }

    const result = await ddb.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: "PK = :pk",
        ExpressionAttributeValues: {
          ":pk": `leave#${leaveId}`,
        },
        ScanIndexForward: false, // newest first
        Limit: 1,
      })
    );

    if (!result.Items || result.Items.length === 0) {
      return buildResponse(404, {
        message: "Leave not found",
      });
    }

    return buildResponse(200, {
      data: result.Items[0],
    });

  } catch (error) {
    console.error("Get Leave Error:", error);
    return buildResponse(500, {
      message: "Internal server error",
    });
  }
};