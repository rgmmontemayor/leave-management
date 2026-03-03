"use client";

import { useState, useEffect } from "react";
import { useLeaves } from "@/lib/hooks/useLeaves";
import { LeaveStatus } from "@/types/leave";
import LeaveForm from "@/components/LeaveForm";
import { useApproveLeave } from "@/lib/hooks/useApproveLeave";
import { useRejectLeave } from "@/lib/hooks/useRejectLeave";
import { useCancelLeave } from "@/lib/hooks/useCancelLeave";
import Modal from "@/components/Modal";

export default function HomePage() {
  const [status, setStatus] = useState<LeaveStatus | undefined>();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading, isError } = useLeaves(status);

  const approveMutation = useApproveLeave();
  const rejectMutation = useRejectLeave();
  const cancelMutation = useCancelLeave();

  useEffect(() => {
    document.body.style.overflow = isModalOpen ? "hidden" : "auto";
  }, [isModalOpen]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">

      {/* Header */}
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-5">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Employee Leave Management System
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">

        {/* Section Title */}
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Leave Requests
          </h2>
        </div>

        {/* Controls Row */}
        <div className="flex justify-between items-center">

          {/* Filters */}
          <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 inline-flex">
            <ModernFilter
              label="All"
              active={!status}
              onClick={() => setStatus(undefined)}
            />
            <ModernFilter
              label="Pending"
              active={status === "PENDING"}
              onClick={() => setStatus("PENDING")}
            />
            <ModernFilter
              label="Approved"
              active={status === "APPROVED"}
              onClick={() => setStatus("APPROVED")}
            />
            <ModernFilter
              label="Rejected"
              active={status === "REJECTED"}
              onClick={() => setStatus("REJECTED")}
            />
            <ModernFilter
              label="Cancelled"
              active={status === "CANCELLED"}
              onClick={() => setStatus("CANCELLED")}
            />
          </div>

          {/* Create Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-sm font-medium rounded-lg transition shadow-sm"
          >
            Create Leave
          </button>
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-slate-600">
                <th className="text-left px-5 py-3 font-medium">Leave ID</th>
                <th className="text-left px-5 py-3 font-medium">Employee</th>
                <th className="text-left px-5 py-3 font-medium">Type</th>
                <th className="text-left px-5 py-3 font-medium">Dates</th>
                <th className="text-left px-5 py-3 font-medium">Status</th>
                <th className="text-left px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    Loading leave requests...
                  </td>
                </tr>
              )}

              {isError && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-red-600">
                    Failed to load leave requests.
                  </td>
                </tr>
              )}

              {data?.map((leave) => (
                <tr
                  key={`${leave.leaveId}-${leave.createdAt}`}
                  className="border-t border-slate-100 hover:bg-slate-50 transition"
                >
                  <td className="px-5 py-4">{leave.leaveId}</td>
                  <td className="px-5 py-4">{leave.employeeId}</td>
                  <td className="px-5 py-4">{leave.leaveType}</td>
                  <td className="px-5 py-4">
                    {leave.startDate} – {leave.endDate}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={leave.status} />
                  </td>
                  <td className="px-5 py-4 space-x-3">

                    {leave.status === "PENDING" && (
                      <>
                        <button
                          onClick={() =>
                            approveMutation.mutate({
                              leaveId: leave.leaveId,
                              createdAt: leave.createdAt,
                            })
                          }
                          className="text-emerald-600 hover:text-emerald-700 text-xs font-medium"
                        >
                          Approve
                        </button>

                        <button
                          onClick={() =>
                            rejectMutation.mutate({
                              leaveId: leave.leaveId,
                              createdAt: leave.createdAt,
                            })
                          }
                          className="text-rose-600 hover:text-rose-700 text-xs font-medium"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {leave.status === "APPROVED" && (
                      <button
                        onClick={() =>
                          cancelMutation.mutate({
                            leaveId: leave.leaveId,
                            createdAt: leave.createdAt,
                          })
                        }
                        className="text-slate-600 hover:text-slate-800 text-xs font-medium"
                      >
                        Cancel
                      </button>
                    )}

                  </td>
                </tr>
              ))}

              {data && data.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    No leave records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <Modal onClose={() => setIsModalOpen(false)}>
          <LeaveForm onSuccess={() => setIsModalOpen(false)} />
        </Modal>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: LeaveStatus }) {
  const styles = {
    PENDING: "bg-amber-100 text-amber-800",
    APPROVED: "bg-emerald-100 text-emerald-800",
    REJECTED: "bg-rose-100 text-rose-800",
    CANCELLED: "bg-slate-200 text-slate-700",
  };

  return (
    <span
      className={`px-2.5 py-1 text-xs font-medium rounded-lg ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function ModernFilter({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium rounded-lg transition
        ${
          active
            ? "bg-indigo-600 text-white shadow-sm"
            : "text-slate-600 hover:bg-slate-100"
        }`}
    >
      {label}
    </button>
  );
}