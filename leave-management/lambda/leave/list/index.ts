import { APIGatewayProxyHandler } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import { buildResponse } from "../shared/response";

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const status = event.queryStringParameters?.status;

    let params: any = {
      TableName: TABLE_NAME,
    };

    if (status) {
      params.FilterExpression = "#status = :status";
      params.ExpressionAttributeNames = {
        "#status": "status",
      };
      params.ExpressionAttributeValues = {
        ":status": status.toUpperCase(),
      };
    }

    const result = await ddb.send(new ScanCommand(params));

    return buildResponse(200, {
      data: result.Items || [],
    });
  } catch (error) {
    console.error("List Leaves Error:", error);
    return buildResponse(500, {
      message: "Internal server error",
    });
  }
};