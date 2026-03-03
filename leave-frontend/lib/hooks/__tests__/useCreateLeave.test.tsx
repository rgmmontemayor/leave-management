import { renderHook, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useCreateLeave } from "../useCreateLeave";

// Mock API 
jest.mock("../../leave-api", () => ({
  createLeave: jest.fn(),
}));

import { createLeave } from "../../leave-api";

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

describe("useCreateLeave Hook", () => {
  it("calls createLeave with correct data", async () => {
    const queryClient = createTestQueryClient();

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );

    (createLeave as jest.Mock).mockResolvedValueOnce({});

    const { result } = renderHook(() => useCreateLeave(), {
      wrapper,
    });

    await act(async () => {
      result.current.mutate({
        employeeId: "EMP001",
        leaveType: "ANNUAL",
        startDate: "2025-12-01",
        endDate: "2025-12-10",
      });
    });

    expect(createLeave).toHaveBeenCalledWith({
      employeeId: "EMP001",
      leaveType: "ANNUAL",
      startDate: "2025-12-01",
      endDate: "2025-12-10",
    });
  });
});