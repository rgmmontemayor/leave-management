import { APIGatewayProxyResult } from 'aws-lambda';

const mockSend = jest.fn();

jest.mock('@aws-sdk/lib-dynamodb', () => {
  return {
    DynamoDBDocumentClient: {
      from: jest.fn(() => ({
        send: mockSend,
      })),
    },
    UpdateCommand: jest.fn(),
    __esModule: true,
  };
});

import { handler } from '../lambda/leave/reject';

describe('Reject Leave Handler', () => {
  const leaveId = '123';
  const createdAt = '2025-01-01T00:00:00.000Z';

  beforeEach(() => {
    process.env.TABLE_NAME = 'test-table';
    mockSend.mockReset();
  });

  /**
   * SUCCESS CASE
   */
  it('should reject leave successfully when status is PENDING', async () => {
    mockSend.mockResolvedValue({});

    const event: any = {
      pathParameters: { id: leaveId },
      queryStringParameters: { createdAt },
    };

    const response = (await handler(
      event,
      {} as any,
      {} as any
    )) as APIGatewayProxyResult;

    const parsed = JSON.parse(response.body);

    expect(response.statusCode).toBe(200);
    expect(parsed.message).toBe('Leave rejected successfully');
    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  /**
   * INVALID STATUS TRANSITION
   * (Already APPROVED / REJECTED / CANCELLED)
   */
  it('should return 409 if status transition is invalid', async () => {
    mockSend.mockRejectedValue({
      name: 'ConditionalCheckFailedException',
    });

    const event: any = {
      pathParameters: { id: leaveId },
      queryStringParameters: { createdAt },
    };

    const response = (await handler(
      event,
      {} as any,
      {} as any
    )) as APIGatewayProxyResult;

    const parsed = JSON.parse(response.body);

    expect(response.statusCode).toBe(409);
    expect(parsed.message).toBe(
      'Leave cannot be rejected. It must exist and be in PENDING status.'
    );
    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  /**
   * UPDATE AFTER DELETE (Error if record does not exist)
   */
  it('should return 409 if record does not exist', async () => {
    mockSend.mockRejectedValue({
      name: 'ConditionalCheckFailedException',
    });

    const event: any = {
      pathParameters: { id: leaveId },
      queryStringParameters: { createdAt },
    };

    const response = (await handler(
      event,
      {} as any,
      {} as any
    )) as APIGatewayProxyResult;

    expect(response.statusCode).toBe(409);
  });

  /**
   * MISSING PARAMETERS
   */
  it('should return 400 if leaveId or createdAt missing', async () => {
    const event: any = {
      pathParameters: {},
      queryStringParameters: {},
    };

    const response = (await handler(
      event,
      {} as any,
      {} as any
    )) as APIGatewayProxyResult;

    const parsed = JSON.parse(response.body);

    expect(response.statusCode).toBe(400);
    expect(parsed.message).toBe(
      'leaveId and createdAt are required'
    );
    expect(mockSend).not.toHaveBeenCalled();
  });
});