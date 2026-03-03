import { APIGatewayProxyResult } from 'aws-lambda';

const mockSend = jest.fn();

jest.mock('@aws-sdk/lib-dynamodb', () => {
  return {
    DynamoDBDocumentClient: {
      from: jest.fn(() => ({
        send: mockSend,
      })),
    },
    PutCommand: jest.fn(),
    __esModule: true,
  };
});

import { handler } from '../lambda/leave/create';

describe('Create Leave Handler', () => {
  beforeEach(() => {
    process.env.TABLE_NAME = 'test-table';
    mockSend.mockReset();
  });

  it('should create leave successfully', async () => {
    mockSend.mockResolvedValue({});

    const mockEvent: any = {
      body: JSON.stringify({
        leaveId: '123',
        employeeId: 'emp-1',
        leaveType: 'ANNUAL',
        startDate: '2025-01-01',
        endDate: '2025-01-05',
      }),
    };

    const response = (await handler(
      mockEvent,
      {} as any,
      {} as any
    )) as APIGatewayProxyResult;

    const parsed = JSON.parse(response.body);

    expect(response.statusCode).toBe(201);
    expect(parsed.message).toBe('Leave request created'); 
    expect(parsed.data.status).toBe('PENDING');
    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  it('should fail if startDate >= endDate', async () => {
    const invalidEvent: any = {
      body: JSON.stringify({
        leaveId: '123',
        employeeId: 'emp-1',
        leaveType: 'ANNUAL',
        startDate: '2025-01-10',
        endDate: '2025-01-05',
      }),
    };

    const response = (await handler(
      invalidEvent,
      {} as any,
      {} as any
    )) as APIGatewayProxyResult;

    const parsed = JSON.parse(response.body);

    expect(response.statusCode).toBe(400);
    expect(parsed.message).toBe(
      'startDate must be earlier than endDate'
    );
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('should return 409 if leave already exists', async () => {
    mockSend.mockRejectedValue({
      name: 'ConditionalCheckFailedException',
    });

    const mockEvent: any = {
      body: JSON.stringify({
        leaveId: '123',
        employeeId: 'emp-1',
        leaveType: 'ANNUAL',
        startDate: '2025-01-01',
        endDate: '2025-01-05',
      }),
    };

    const response = (await handler(
      mockEvent,
      {} as any,
      {} as any
    )) as APIGatewayProxyResult;

    const parsed = JSON.parse(response.body);

    expect(response.statusCode).toBe(409);
    expect(parsed.message).toBe('Leave with this ID already exists');
    expect(mockSend).toHaveBeenCalledTimes(1);
  });
});