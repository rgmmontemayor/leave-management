export type LeaveStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

  export type LeaveType =
  | "ANNUAL"
  | "SICK"
  | "EMERGENCY"
  | "MATERNITY"
  | "UNPAID";

export interface Leave {
  leaveId: string;
  employeeId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  status: LeaveStatus;
  createdAt: string;
  updatedAt: string;
}

