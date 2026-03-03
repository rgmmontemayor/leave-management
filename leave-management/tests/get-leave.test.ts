import { APIGatewayProxyResult } from "aws-lambda";

const mockSend = jest.fn();

jest.mock("@aws-sdk/lib-dynamodb", () => {
  return {
    DynamoDBDocumentClient: {
      from: jest.fn(() => ({
        send: mockSend,
      })),
    },
    QueryCommand: jest.fn(),
    __esModule: true,
  };
});

import { handler } from "../lambda/leave/get";

describe("Get Leave Handler", () => {
  beforeEach(() => {
    process.env.TABLE_NAME = "test-table";
    mockSend.mockReset();
  });

  it("should return leave if found", async () => {
    mockSend.mockResolvedValue({
      Items: [{ leaveId: "123", status: "PENDING" }],
    });

    const event: any = {
      pathParameters: { id: "123" },
    };

    const response = (await handler(
      event,
      {} as any,
      {} as any
    )) as APIGatewayProxyResult;

    const parsed = JSON.parse(response.body);

    expect(response.statusCode).toBe(200);
    expect(parsed.data.status).toBe("PENDING");
  });

  it("should return 404 if leave not found", async () => {
    mockSend.mockResolvedValue({ Items: [] });

    const event: any = {
      pathParameters: { id: "123" },
    };

    const response = (await handler(
      event,
      {} as any,
      {} as any
    )) as APIGatewayProxyResult;

    expect(response.statusCode).toBe(404);
  });

  it("should return 400 if id missing", async () => {
    const event: any = {
      pathParameters: {},
    };

    const response = (await handler(
      event,
      {} as any,
      {} as any
    )) as APIGatewayProxyResult;

    expect(response.statusCode).toBe(400);
  });
});