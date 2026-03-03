"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rejectLeave } from "../leave-api";
import toast from "react-hot-toast";
import { AxiosError } from "axios";

interface RejectLeaveInput {
  leaveId: string;
  createdAt: string;
}

interface ApiErrorResponse {
  message?: string;
}

export const useRejectLeave = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ leaveId, createdAt }: RejectLeaveInput) =>
      rejectLeave(leaveId, createdAt),

    onSuccess: () => {
      toast.success("Leave rejected");
      queryClient.invalidateQueries({ queryKey: ["leaves"] });
    },

    onError: (error: unknown) => {
      let errorMessage = "Failed to reject leave";

      if (error instanceof AxiosError) {
        const data = error.response?.data as ApiErrorResponse | undefined;

        if (data?.message) {
          errorMessage = data.message;
        }
      }

      toast.error(errorMessage);
    },
  });
};