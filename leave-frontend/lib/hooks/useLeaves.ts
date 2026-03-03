"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchLeaves } from "../leave-api";
import { LeaveStatus } from "@/types/leave";

export const useLeaves = (status?: LeaveStatus) => {
  return useQuery({
    queryKey: ["leaves", status],
    queryFn: () => fetchLeaves(status),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};