"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { approveLeave } from "../leave-api";
import toast from "react-hot-toast";

interface ApproveLeaveInput {
  leaveId: string;
  createdAt: string;
}

export const useApproveLeave = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ leaveId, createdAt }: ApproveLeaveInput) =>
      approveLeave(leaveId, createdAt),

    onSuccess: () => {
      toast.success("Leave approved");
      queryClient.invalidateQueries({ queryKey: ["leaves"] });
    },

    onError: () => {
      toast.error("Failed to approve leave");
    },
  });
};