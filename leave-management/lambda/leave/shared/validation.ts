import { z } from "zod";

export const createLeaveSchema = z.object({
  employeeId: z.string().min(1),
  leaveType: z.enum([
    "ANNUAL",
    "SICK",
    "EMERGENCY",
    "MATERNITY",
    "UNPAID",
  ]),
  startDate: z.string(),
  endDate: z.string(),
});