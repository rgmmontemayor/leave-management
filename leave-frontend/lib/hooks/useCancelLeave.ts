"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cancelLeave } from "../leave-api";
import toast from "react-hot-toast";
import { AxiosError } from "axios";

interface CancelLeaveInput {
  leaveId: string;
  createdAt: string;
}

interface ApiErrorResponse {
  message?: string;
}

export const useCancelLeave = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ leaveId, createdAt }: CancelLeaveInput) =>
      cancelLeave(leaveId, createdAt),

    onSuccess: () => {
      toast.success("Leave cancelled");
      queryClient.invalidateQueries({ queryKey: ["leaves"] });
    },

    onError: (error: unknown) => {
      let errorMessage = "Failed to cancel leave";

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