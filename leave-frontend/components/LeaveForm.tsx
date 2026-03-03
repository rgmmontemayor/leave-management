"use client";

import { useState } from "react";
import { useCreateLeave } from "@/lib/hooks/useCreateLeave";

interface LeaveFormProps {
  onSuccess?: () => void;
}

const LEAVE_TYPES = [
  { value: "ANNUAL", label: "Annual Leave" },
  { value: "SICK", label: "Sick Leave" },
  { value: "EMERGENCY", label: "Emergency Leave" },
  { value: "MATERNITY", label: "Maternity Leave" },
  { value: "UNPAID", label: "Unpaid Leave" },
];

export default function LeaveForm({ onSuccess }: LeaveFormProps) {
  const { mutate, isPending } = useCreateLeave();

  const [form, setForm] = useState({
    employeeId: "",
    leaveType: "",
    startDate: "",
    endDate: "",
  });

  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSelectChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setForm({
      ...form,
      leaveType: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (new Date(form.startDate) >= new Date(form.endDate)) {
      setError("Start date must be earlier than end date.");
      return;
    }

    mutate(form, {
      onSuccess: () => {
        setForm({
          employeeId: "",
          leaveType: "",
          startDate: "",
          endDate: "",
        });

        onSuccess?.();
      },
    });
  };

  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold mb-6">
        Create Leave Request
      </h2>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {/* Employee ID */}
        <InputField
          name="employeeId"
          label="Employee ID"
          value={form.employeeId}
          onChange={handleInputChange}
        />

        {/* Leave Type */}
        <div className="flex flex-col">
          <label
            htmlFor="leaveType"
            className="text-xs font-medium mb-1 text-gray-600"
          >
            Leave Type
          </label>
          <select
            id="leaveType"
            name="leaveType"
            value={form.leaveType}
            onChange={handleSelectChange}
            required
            className="border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-gray-800"
          >
            <option value="">Select leave type</option>
            {LEAVE_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Start Date */}
        <InputField
          type="date"
          name="startDate"
          label="Start Date"
          value={form.startDate}
          onChange={handleInputChange}
        />

        {/* End Date */}
        <InputField
          type="date"
          name="endDate"
          label="End Date"
          value={form.endDate}
          onChange={handleInputChange}
        />

        {/* Error Message */}
        {error && (
          <div className="md:col-span-2 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Buttons */}
        <div className="md:col-span-2 flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onSuccess}
            className="px-4 py-2 text-sm border border-gray-400"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isPending}
            className="px-5 py-2 text-sm font-medium bg-gray-800 text-white disabled:opacity-50"
          >
            {isPending ? "Submitting..." : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
}

function InputField({
  name,
  label,
  value,
  type = "text",
  onChange,
}: {
  name: string;
  label: string;
  value: string;
  type?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex flex-col">
      <label
        htmlFor={name}
        className="text-xs font-medium mb-1 text-gray-600"
      >
        {label}
      </label>
      <input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required
        className="border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-gray-800"
      />
    </div>
  );
}