import { APIGatewayProxyResult } from "aws-lambda";

const mockSend = jest.fn();

jest.mock("@aws-sdk/lib-dynamodb", () => {
  return {
    DynamoDBDocumentClient: {
      from: jest.fn(() => ({
        send: mockSend,
      })),
    },
    ScanCommand: jest.fn(),
    __esModule: true,
  };
});

import { handler } from "../lambda/leave/list";

describe("List Leaves Handler", () => {
  beforeEach(() => {
    process.env.TABLE_NAME = "test-table";
    mockSend.mockReset();
  });

  it("should return all leaves", async () => {
    mockSend.mockResolvedValue({
      Items: [{ leaveId: "1" }, { leaveId: "2" }],
    });

    const event: any = {};

    const response = (await handler(
      event,
      {} as any,
      {} as any
    )) as APIGatewayProxyResult;

    const parsed = JSON.parse(response.body);

    expect(response.statusCode).toBe(200);
    expect(parsed.data.length).toBe(2);
  });

  it("should filter by status", async () => {
    mockSend.mockResolvedValue({
      Items: [{ leaveId: "1", status: "PENDING" }],
    });

    const event: any = {
      queryStringParameters: { status: "PENDING" },
    };

    const response = (await handler(
      event,
      {} as any,
      {} as any
    )) as APIGatewayProxyResult;

    expect(response.statusCode).toBe(200);
  });
});