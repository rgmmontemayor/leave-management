"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createLeave } from "../leave-api";
import toast from "react-hot-toast";
import { AxiosError } from "axios";

interface CreateLeaveInput {
  employeeId: string;
  leaveType: string;
  startDate: string;
  endDate: string;
}

interface ApiErrorResponse {
  message?: string;
}

export const useCreateLeave = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateLeaveInput) =>
      createLeave(input),

    onSuccess: () => {
      toast.success("Leave created successfully");
      queryClient.invalidateQueries({ queryKey: ["leaves"] });
    },

    onError: (error: unknown) => {
      let errorMessage = "Failed to create leave";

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