"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  Clock,
  CheckCircle2,
  XCircle,
  ClipboardCheck,
  Users,
  CalendarDays,
  Plus,
} from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import DataTable from "@/components/Templates/reacttable";
// import { useFormData } from "../Context/FormDataContext";

const API_URL = process.env.NEXT_PUBLIC_URL;

type FilterType = "PENDING" | "FF_PENDING" | "COMPLETED" | "REJECTED" | "ALL";

type ExitRequest = {
  id: string;
  exitId: string;
  empCode: string;
  empName: string;
  mobile: string;
  designation: string;
  department: string;
  joiningDate: string;
  leftDate: string;
  relievingDate: string;
  employeeReason: string;
  hodReason: string;
  hrReason: string;
  employeeFeedback: string;
  noticePeriod: string;
  status: FilterType;
  rawStatus: string;
  rejectReason: string;
  rejectedBy: string;
  raw: any;
};

const STATUS_MAP: Record<Exclude<FilterType, "ALL">, string> = {
  PENDING: "2",
  FF_PENDING: "3",
  COMPLETED: "4",
  REJECTED: "0",
};

const FILTERS: {
  key: FilterType;
  title: string;
  description: string;
  color: string;
  dot: string;
  icon: React.ElementType;
}[] = [
  {
    key: "PENDING",
    title: "Pending HR",
    description: "Clearance and interview due",
    color: "text-yellow-700 dark:text-yellow-400",
    dot: "bg-yellow-600",
    icon: Clock,
  },
  {
    key: "FF_PENDING",
    title: "F&F pending",
    description: "Payslip to be saved",
    color: "text-indigo-700 dark:text-indigo-400",
    dot: "bg-indigo-600",
    icon: ClipboardCheck,
  },
  {
    key: "COMPLETED",
    title: "With CEO / done",
    description: "HR part complete",
    color: "text-emerald-700 dark:text-emerald-400",
    dot: "bg-emerald-600",
    icon: CheckCircle2,
  },
  {
    key: "REJECTED",
    title: "Rejected",
    description: "Closed by HR",
    color: "text-red-700 dark:text-red-400",
    dot: "bg-red-600",
    icon: XCircle,
  },
  {
    key: "ALL",
    title: "All",
    description: "Everything past HOD",
    color: "text-slate-600 dark:text-slate-300",
    dot: "bg-slate-500",
    icon: Users,
  },
];

const getText = (...values: any[]) => {
  const value = values.find(
    (item) => item !== undefined && item !== null && String(item).trim() !== "",
  );

  return value === undefined ? "" : String(value).trim();
};

const getDate = (value: any) => {
  if (!value) return "";

  const dateValue =
    typeof value === "object" && value.date ? value.date : value;

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return String(dateValue);
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const getCategory = (item: any): FilterType => {
  const status = Number(item?.Status);

  switch (status) {
    case 2:
      return "PENDING";
    case 3:
      return "FF_PENDING";
    case 4:
      return "COMPLETED";
    case 0:
      return "REJECTED";
    default:
      return "PENDING";
  }
};

const mapExitRequest = (item: any, index: number): ExitRequest => {
  const empCode = getText(
    item?.Emp_Code,
    item?.EMP_CODE,
    item?.EMPCODE,
    item?.Employee_Code
  );

  const empName = getText(
    item?.Emp_Name,
    item?.EMP_NAME,
    item?.Employee_Name,
    item?.Name
  );

  return {
    id: getText(
      item?.UTD,
      item?.Tran_id,
      item?.TRAN_ID,
      item?.Id,
      item?.ID,
      `${empCode}_${index}`
    ),

    exitId: getText(
      item?.Exit_Id,
      item?.EXIT_ID,
      item?.Exit_No,
      item?.Tran_id,
      item?.TRAN_ID,
      item?.UTD
    ),

    empCode,
    empName,

    mobile: getText(
      item?.Mobile,
      item?.MOBILE,
      item?.Mobile_No,
      item?.MOBILE_NO,
      item?.Contact_No,
      item?.Phone
    ),

    designation: getText(
      item?.Designation,
      item?.DESIGNATION,
      item?.Desig_Name
    ),

    department: getText(
      item?.Department_label,
      item?.Department,
      item?.DEPARTMENT,
      item?.Dept_Name
    ),

    joiningDate: getDate(
      item?.Joining_Date ||
      item?.JOINING_DATE ||
      item?.DOJ ||
      item?.Date_Of_Joining
    ),

    leftDate: getDate(
      item?.Left_Date ||
      item?.HOD_Left_Date ||
      item?.Proposed_Left_Date ||
      item?.Actual_Left_Date
    ),

    relievingDate: getDate(
      item?.Relieving_Date ||
      item?.RELIEVING_DATE ||
      item?.Actual_Relieving_Date ||
      item?.Relieve_Date
    ),

    employeeReason: getText(
      item?.Emp_Reason,
      item?.EMP_REASON,
      item?.Employee_Reason,
      item?.EmployeeReason
    ),

    hodReason: getText(
      item?.HOD_Reason,
      item?.HOD_Remark,
      item?.HOD_REMARK,
      item?.HOD_REASON
    ),

    hrReason: getText(
      item?.HR_Reason,
      item?.HR_Remark,
      item?.HR_REMARK,
      item?.HR_REASON
    ),

    employeeFeedback: getText(
      item?.Employee_Feedback,
      item?.EMPLOYEE_FEEDBACK,
      item?.Emp_Feedback,
      item?.Feedback
    ),

    noticePeriod: getText(
      item?.Notice_Period,
      item?.NOTICE_PERIOD,
      item?.NoticePeriod
    ),

    status: getCategory(item),
    rawStatus: getText(item?.Status),

    rejectReason: getText(
      item?.Reject_Reason,
      item?.REJECT_REASON,
      item?.Rejected_Reason
    ),

    rejectedBy: getText(
      item?.Rejected_By,
      item?.REJECTED_BY,
      item?.Reject_By
    ),

    raw: item,
  };
};

const Progress = ({ status }: { status: FilterType }) => {
  const steps = ["Employee", "HOD", "HR", "Final"];

  const completed =
    status === "REJECTED"
      ? 2
      : status === "PENDING"
        ? 2
        : status === "FF_PENDING"
          ? 3
          : 4;

  return (
    <div className="flex min-w-[105px] items-center gap-1.5">
      {steps.map((step, index) => {
        const isDone = index < completed;
        const isCurrent = index === completed && completed < 4;

        return (
          <React.Fragment key={step}>
            <span
              title={step}
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                isDone
                  ? status === "REJECTED" && index === 2
                    ? "bg-red-500"
                    : "bg-emerald-600"
                  : isCurrent
                    ? "bg-yellow-500"
                    : "bg-slate-300 dark:bg-slate-600"
              }`}
            />

            {index !== steps.length - 1 && (
              <span
                className={`h-[2px] w-3 ${
                  index < completed - 1
                    ? "bg-yellow-500"
                    : "bg-slate-200 dark:bg-slate-700"
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default function HRViewPage() {
  const router = useRouter();
  const user: any = useCurrentUser();

  // const { setFormData } = useFormData();

  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState<ExitRequest[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>("COMPLETED");

  const fetchExitRequests = useCallback(async () => {
    if (!user?.Comp_Code) return;

    try {
      setLoading(true);

      const statusList = ["2", "3", "4", "0"];

      const responses = await Promise.all(
        statusList.map((status) =>
          axios.post(
            `${API_URL}/Emp_Exit/GetHrViewData`,
            {
              Loc_Code: user?.branch,
              Status: status,
              EmpCode: user?.EMPCODE,
            },
            {
              headers: {
                compcode: user?.Comp_Code,
                name: user?.name,
              },
            },
          ),
        ),
      );

      const allRecords: any[] = [];

      responses.forEach((response) => {
        const result =
          response?.data?.Result ??
          response?.data?.result ??
          response?.data?.data ??
          [];

        if (
          response?.data?.Status === false ||
          response?.data?.status === false
        ) {
          return;
        }

        if (Array.isArray(result)) {
          allRecords.push(...result);
        }
      });

      const uniqueRecords = Array.from(
        new Map(
          allRecords.map((item, index) => [
            getText(
              item?.UTD,
              item?.Tran_id,
              item?.TRAN_ID,
              item?.Id,
              `${item?.Emp_Code || item?.EMP_CODE}_${item?.Status}_${index}`,
            ),
            item,
          ]),
        ).values(),
      );

      setRequests(
        uniqueRecords.map((item, index) => mapExitRequest(item, index)),
      );
    } catch (error: any) {
      console.error(
        "Error fetching HR exit data:",
        error?.response?.data || error?.message,
      );

      Swal.fire({
        icon: "error",
        title: "Unable to load exit requests",
        text:
          error?.response?.data?.Message ||
          error?.response?.data?.message ||
          error?.message ||
          "Please try again.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  }, [user?.Comp_Code, user?.branch, user?.EMPCODE, user?.name]);

  useEffect(() => {
    fetchExitRequests();
  }, [fetchExitRequests]);

  const counts = useMemo(() => {
    return {
      PENDING: requests.filter((item) => item.status === "PENDING").length,

      FF_PENDING: requests.filter((item) => item.status === "FF_PENDING")
        .length,

      COMPLETED: requests.filter((item) => item.status === "COMPLETED").length,

      REJECTED: requests.filter((item) => item.status === "REJECTED").length,

      ALL: requests.length,
    };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    if (activeFilter === "ALL") {
      return requests;
    }

    return requests.filter((item) => item.status === activeFilter);
  }, [requests, activeFilter]);

  const openRequest = async (row: any) => {
    const item = row?.original ?? row;

    if (!item) return;

    const rawData = item?.raw ?? item;
    const status = Number(rawData?.Status);

    if (status === 0) {
      await Swal.fire({
        icon: "info",
        title: "Rejected Request",
        html: `
          <div style="text-align:left">
            <p><strong>Status:</strong> Rejected</p>
            <p><strong>Rejected By:</strong> ${getText(rawData?.Rejected_By, "N/A")}</p>
            <p><strong>Reason:</strong> ${getText(rawData?.Reject_Reason, "N/A")}</p>
            <p><strong>Stage:</strong> ${getText(rawData?.Rejected_Stage, "N/A")}</p>
          </div>
        `,
        confirmButtonText: "View Details",
        confirmButtonColor: "#4f46e5",
      });

      // setFormData({ ...rawData, readOnly: true });

      router.push("payroll/employee-exit-process/employee-exit-by-hr");

      return;
    }

    if (status === 3) {
      await Swal.fire({
        icon: "info",
        title: "Read Only Mode",
        text: "This request has been approved by HR and is pending CEO approval. You can only view the details.",
        confirmButtonText: "OK",
        confirmButtonColor: "#4f46e5",
      });

      // setFormData({ ...rawData, readOnly: true });

      router.push("/payroll/employee-exit-process/employee-exit-by-hr");

      return;
    }

    if (status === 4) {
      await Swal.fire({
        icon: "info",
        title: "Read Only Mode",
        text: "This request has been completed. You can only view the details.",
        confirmButtonText: "OK",
        confirmButtonColor: "#4f46e5",
      });

      // setFormData({ ...rawData, readOnly: true });

      router.push("/payroll/employee-exit-process/employee-exit-by-hr");

      return;
    }

    if (status === 2) {
      // setFormData({ ...rawData, readOnly: false });

      router.push("/payroll/employee-exit-process/employee-exit-by-hr");

      return;
    }

    Swal.fire({
      icon: "warning",
      title: "Cannot Edit",
      text: `Status ${status} - This request is no longer editable.`,
    });
  };

  const raiseExitByHR = () => {
  router.push("/payroll/employee-exit-process/employee-exit-by-hr");
};

 const columns = useMemo(
  () => [
    {
      Header: "Employee Code",
      accessor: "empCode",
      minWidth: 120,
      Cell: ({ value }: any) => (
        <span className="whitespace-nowrap text-sm font-semibold text-slate-800 dark:text-slate-200">
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "Employee Name",
      accessor: "empName",
      minWidth: 180,
      Cell: ({ value }: any) => (
        <span className="whitespace-nowrap text-sm font-semibold text-slate-800 dark:text-slate-200">
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "Mobile",
      accessor: "mobile",
      minWidth: 120,
      Cell: ({ value }: any) => (
        <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "Designation",
      accessor: "designation",
      minWidth: 150,
      Cell: ({ value }: any) => (
        <span className="text-sm text-slate-700 dark:text-slate-300">
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "Department",
      accessor: "department",
      minWidth: 140,
      Cell: ({ value }: any) => (
        <span className="text-sm text-slate-700 dark:text-slate-300">
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "Joining Date",
      accessor: "joiningDate",
      minWidth: 120,
      Cell: ({ value }: any) => (
        <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "Left Date",
      accessor: "leftDate",
      minWidth: 120,
      Cell: ({ value }: any) => (
        <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "Relieving Date",
      accessor: "relievingDate",
      minWidth: 130,
      Cell: ({ value }: any) => (
        <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "Employee Reason",
      accessor: "employeeReason",
      minWidth: 200,
      Cell: ({ value }: any) => (
        <span
          title={value || ""}
          className="block max-w-[250px] truncate text-sm text-slate-700 dark:text-slate-300"
        >
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "HOD Reason",
      accessor: "hodReason",
      minWidth: 200,
      Cell: ({ value }: any) => (
        <span
          title={value || ""}
          className="block max-w-[250px] truncate text-sm text-slate-700 dark:text-slate-300"
        >
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "HR Reason",
      accessor: "hrReason",
      minWidth: 200,
      Cell: ({ value }: any) => (
        <span
          title={value || ""}
          className="block max-w-[250px] truncate text-sm text-slate-700 dark:text-slate-300"
        >
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "Employee Feedback",
      accessor: "employeeFeedback",
      minWidth: 200,
      Cell: ({ value }: any) => (
        <span
          title={value || ""}
          className="block max-w-[250px] truncate text-sm text-slate-700 dark:text-slate-300"
        >
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "Notice Period",
      accessor: "noticePeriod",
      minWidth: 120,
      Cell: ({ value }: any) => (
        <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "Status",
      accessor: "status",
      minWidth: 130,
      Cell: ({ value }: any) => {
        const statusConfig: Record<string, string> = {
          PENDING:
            "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300",
          FF_PENDING:
            "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
          COMPLETED:
            "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
          REJECTED:
            "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
        };

        const statusLabel: Record<string, string> = {
          PENDING: "Pending HR",
          FF_PENDING: "F&F Pending",
          COMPLETED: "Completed",
          REJECTED: "Rejected",
        };

        return (
          <span
            className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
              statusConfig[value] ||
              "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {statusLabel[value] || value || "--"}
          </span>
        );
      },
    },
    {
      Header: "Reject Reason",
      accessor: "rejectReason",
      minWidth: 200,
      Cell: ({ value }: any) => (
        <span
          title={value || ""}
          className="block max-w-[250px] truncate text-sm text-red-700 dark:text-red-400"
        >
          {value || "--"}
        </span>
      ),
    },
    {
      Header: "Rejected By",
      accessor: "rejectedBy",
      minWidth: 140,
      Cell: ({ value }: any) => (
        <span className="text-sm text-slate-700 dark:text-slate-300">
          {value || "--"}
        </span>
      ),
    },
  ],
  []
);

  return (
    <div className="min-h-screen bg-slate-50 p-3 dark:bg-slate-950 sm:p-5">
      <div className="mx-auto flex max-w-[1700px] flex-col gap-5">
        {/* PAGE HEADER */}
        <div className="mb-2 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              HR view
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Requests the HOD has approved. Record department NOCs, assets and
              the exit interview, then move to full & final.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <AButton
              type="button"
              variant="primary"
              onClick={raiseExitByHR}
              className="inline-flex items-center gap-2"
            >
              <Plus size={17} />
              Raise exit by HR
            </AButton>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="mb-1 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {FILTERS.map((filter) => {
            const Icon = filter.icon;
            const active = activeFilter === filter.key;

            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => setActiveFilter(filter.key)}
                className={`rounded-2xl border p-4 text-left shadow-sm transition ${
                  active
                    ? "border-indigo-500 bg-indigo-50/40 ring-1 ring-indigo-500 dark:bg-indigo-950/40"
                    : "border-slate-200 bg-white hover:border-indigo-200 hover:shadow dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-700"
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${filter.dot}`}
                    />

                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {filter.title}
                    </span>
                  </div>

                  <Icon size={16} className={filter.color} />
                </div>

                <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {counts[filter.key]}
                </div>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {filter.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* TABLE CONTAINER */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
          {/* TABLE HEADER */}
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-700 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {filteredRequests.length} exit requests
              </h2>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Review and process employee exit requests
              </p>
            </div>
          </div>

          {/* DATATABLE COMPONENT */}
          <div className="p-3">
            <DataTable
              columns={columns}
              data={filteredRequests}
              showTopSearch={true}
              showExcelExport={true}
              resetFilters={true}
              showColumnFilters={true}
              showPageSizeInFooter={true}
              onRowDoubleClick={openRequest}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
