import { api } from "./api";
import { Leave, LeaveStatus } from "@/types/leave";

/* ================================
   FETCH LEAVES
================================ */
export const fetchLeaves = async (
  status?: LeaveStatus
): Promise<Leave[]> => {
  const response = await api.get("/v1/leaves", {
    params: status ? { status } : undefined,
  });

  return response.data.data;
};

/* ================================
   CREATE LEAVE
================================ */
export interface CreateLeaveInput {
  employeeId: string;
  leaveType: string;
  startDate: string;
  endDate: string;
}

export const createLeave = async (
  payload: CreateLeaveInput
): Promise<Leave> => {
  const response = await api.post("/v1/leaves", payload);
  return response.data.data;
};

/* ================================
   APPROVE LEAVE
================================ */
export const approveLeave = async (
  leaveId: string,
  createdAt: string
) => {
  const response = await api.patch(
    `/v1/leaves/${leaveId}/approve`,
    {},
    {
      params: { createdAt },
    }
  );

  return response.data.data;
};

/* ================================
   REJECT LEAVE
================================ */
export const rejectLeave = async (
  leaveId: string,
  createdAt: string
) => {
  const response = await api.patch(
    `/v1/leaves/${leaveId}/reject`,
    {},
    {
      params: { createdAt },
    }
  );

  return response.data.data;
};

/* ================================
   CANCEL LEAVE
================================ */
export const cancelLeave = async (
  leaveId: string,
  createdAt: string
) => {
  const response = await api.patch(
    `/v1/leaves/${leaveId}/cancel`,
    {},
    {
      params: { createdAt },
    }
  );

  return response.data.data;
};