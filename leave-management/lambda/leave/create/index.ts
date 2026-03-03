import { APIGatewayProxyHandler } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";
import { createLeaveSchema } from "../shared/validation";
import { buildResponse } from "../shared/response";

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME!;

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // 1️⃣ Ensure body exists
    if (!event.body) {
      return buildResponse(400, { message: "Request body required" });
    }

    // 2️⃣ Parse & validate request body
    const parsedBody = createLeaveSchema.safeParse(JSON.parse(event.body));

    if (!parsedBody.success) {
      return buildResponse(400, {
        message: "Validation failed",
        errors: parsedBody.error.flatten(),
      });
    }

    const { employeeId, leaveType, startDate, endDate } =
      parsedBody.data;

    // 3️⃣ Date validation
    if (new Date(startDate) >= new Date(endDate)) {
      return buildResponse(400, {
        message: "startDate must be earlier than endDate",
      });
    }

    // 4️⃣ Generate IDs & timestamps
    const leaveId = randomUUID();
    const createdAt = new Date().toISOString();

    const item = {
      PK: `leave#${leaveId}`,
      SK: `createdAt#${createdAt}`,
      leaveId,
      employeeId,
      leaveType,
      startDate,
      endDate,
      status: "PENDING",
      createdAt,
      updatedAt: createdAt,
    };

    // 5️⃣ Insert with duplicate protection
    await ddb.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: item,
        ConditionExpression: "attribute_not_exists(PK)",
      })
    );

    return buildResponse(201, {
      message: "Leave request created",
      data: item,
    });
  } catch (error: any) {
    // 6️⃣ Handle duplicate error properly
    if (error?.name === "ConditionalCheckFailedException") {
      return buildResponse(409, {
        message: "Leave with this ID already exists",
      });
    }

    console.error("Create Leave Error:", error);
    return buildResponse(500, { message: "Internal server error" });
  }
};