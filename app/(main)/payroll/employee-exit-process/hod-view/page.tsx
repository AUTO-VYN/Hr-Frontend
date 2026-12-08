"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  Search,
  RotateCcw,
  Download,
  Plus,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock3,
  Users,
  Eye,
  FileText,
} from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import useExcelDownload from "@/app/hooks/excel-download";
import DataTable from "@/components/Templates/reacttable";
import { useFormData } from "../raise-exit-for-employee/Context/FormDataContext";
import HashloaderComponent from "@/components/Templates/hashloader";
import AButton from "@/components/atoms/Button";

/* ------------------------------------------------------------------ */
/* API CONFIGURATION                                                   */
/* ------------------------------------------------------------------ */

const API_URL = process.env.NEXT_PUBLIC_URL;

const API = {
  LIST: "/Emp_Exit/getExitempforhod",
};

type ExitStatus = "Pending" | "Approved" | "Rejected";

type ActiveStatus = ExitStatus | "All";

type ExitRequest = {
  UTD: string;
  EXIT_ID: string;
  EMP_CODE: string;
  EMP_NAME: string;
  DESIGNATION: string;
  DEPARTMENT: string;
  REQUEST_DATE: string;
  LEFT_DATE: string;
  NOTICE_PERIOD: string;
  REASON: string;
  STATUS: ExitStatus;
  STATUS_CODE: number;
  STATUS_LABEL: string;
  REMARKS: string;
  [key: string]: any;
};

/* ------------------------------------------------------------------ */
/* HELPERS                                                             */
/* ------------------------------------------------------------------ */

const getArray = (value: any): any[] => {
  if (Array.isArray(value)) return value;

  if (Array.isArray(value?.data)) return value.data;

  if (Array.isArray(value?.Result)) return value.Result;

  if (Array.isArray(value?.result)) return value.result;

  if (Array.isArray(value?.recordset)) return value.recordset;

  return [];
};

const getText = (...values: any[]): string => {
  for (const value of values) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return String(value).trim();
    }
  }

  return "";
};

const getApiError = (error: any) =>
  error?.response?.data?.Message ||
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong. Please try again.";

const formatDate = (value: any): string => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
};

/* ------------------------------------------------------------------ */
/* STATUS MAPPING                                                      */
/* ------------------------------------------------------------------ */

const getStatusCode = (item: any): number => {
  const value =
    item?.Status ?? item?.STATUS ?? item?.status ?? item?.APPROVAL_STATUS;

  const numberValue = Number(value);

  return Number.isNaN(numberValue) ? 1 : numberValue;
};

const getStatus = (value: any): ExitStatus => {
  const status = Number(value);

  if (status === 0) return "Rejected";

  if (status === 1) return "Pending";

  if (status === 2 || status === 3 || status === 4) {
    return "Approved";
  }

  const text = String(value ?? "").toLowerCase();

  if (text.includes("reject")) return "Rejected";

  if (text.includes("approv") || text.includes("complete")) {
    return "Approved";
  }

  return "Pending";
};

/* ------------------------------------------------------------------ */
/* DATA MAPPING                                                        */
/* ------------------------------------------------------------------ */

const mapExitRequest = (item: any): ExitRequest => {
  const statusCode = getStatusCode(item);

  const employeeCode = getText(
    item?.Emp_Code,
    item?.EMP_CODE,
    item?.EMPCODE,
    item?.EmployeeCode,
  );

  const employeeName = getText(
    item?.Emp_Name,
    item?.EMP_NAME,
    item?.EmployeeName,
    item?.EMPLOYEE_NAME,
  );

  return {
    ...item,

    UTD: getText(item?.UTD, item?.Tran_id, item?.UID, item?.utd),

    EXIT_ID: getText(
      item?.EXIT_ID,
      item?.Exit_Id,
      item?.EXIT_NO,
      item?.Exit_No,
      item?.Tran_id,
      item?.UID,
    ),

    EMP_CODE: employeeCode,
    EMP_NAME: employeeName,

    MOBILE: getText(item?.Mobile_no, item?.Mobile_No, item?.MOBILE),

    DESIGNATION: getText(
      item?.Designation,
      item?.DESIGNATION,
      item?.DESG_NAME,
    ),

    DEPARTMENT: getText(
      item?.Department_label,
      item?.Department,
      item?.DEPARTMENT,
      item?.DEPT_NAME,
    ),

    REQUEST_DATE: getText(
      item?.Request_Date,
      item?.REQUEST_DATE,
      item?.Created_Date,
      item?.EXIT_REQUEST_DATE,
    ),

    JOINING_DATE: getText(item?.Joining_Date, item?.JOINING_DATE),

    LEFT_DATE: getText(
      item?.Left_Date,
      item?.LEFT_DATE,
      item?.LAST_WORKING_DATE,
      item?.Last_Working_Date,
    ),

    RELIEVING_DATE: getText(
      item?.Relieving_Date,
      item?.RELIEVING_DATE,
    ),

    NOTICE_PERIOD: getText(
      item?.Notice_Period,
      item?.NOTICE_PERIOD,
      item?.NOTICE_DAYS,
    ),

    REASON: getText(
      item?.Emp_Reason,
      item?.REASON,
      item?.Reason,
      item?.EXIT_REASON,
      item?.Exit_Reason,
    ),

    HOD_REASON: getText(item?.HOD_Reason, item?.HOD_REASON),

    HR_REASON: getText(item?.HR_Reason, item?.HR_REASON),

    EMPLOYEE_FEEDBACK: getText(
      item?.Exit_Feedback,
      item?.EXIT_FEEDBACK,
    ),

    STATUS: getStatus(statusCode),

    STATUS_CODE: statusCode,

    STATUS_LABEL: getText(
      item?.Display_Status,
      item?.Status_Label,
      item?.STATUS_LABEL,
      item?.Status_Desc,
    ),

    REMARKS: getText(
      item?.Reject_Reason,
      item?.REJECT_REASON,
      item?.REMARKS,
      item?.Remarks,
      item?.APPROVAL_REMARKS,
    ),

    REJECT_REASON: getText(
      item?.Reject_Reason,
      item?.REJECT_REASON,
    ),

    REJECTED_BY: getText(
      item?.Rejected_By,
      item?.REJECTED_BY,
    ),
  };
};

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */
export default function HODExitPage() {
  const router = useRouter();
  const user = useCurrentUser();
  const { handleExcelDownload } = useExcelDownload();
  const { setFormData } = useFormData();
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<ExitRequest[]>([]);
  const [searchText, setSearchText] = useState("");
  const [activeStatus, setActiveStatus] = useState<ActiveStatus>("Pending");

  /* ---------------------------------------------------------------- */
  /* API FUNCTION                                                      */
  /* ---------------------------------------------------------------- */

  const postApi = useCallback(
    async (endpoint: string, payload: any) => {
      if (!API_URL) {
        throw new Error("NEXT_PUBLIC_URL is not configured.");
      }

      if (!user?.Comp_Code) {
        throw new Error("Company code is not available.");
      }

      return axios.post(`${API_URL}${endpoint}`, payload, {
        headers: {
          compcode: user.Comp_Code,
          name: user?.name || "",
        },
      });
    },
    [user?.Comp_Code, user?.name],
  );

  /* ---------------------------------------------------------------- */
  /* FETCH EXIT REQUESTS                                               */
  /* ---------------------------------------------------------------- */

  const fetchExitRequests = useCallback(async () => {
    if (!user?.Comp_Code || !user?.branch) return;

    try {
      setLoading(true);

      // Fetch all three status groups for dashboard counts.
      const statusList = ["1", "2", "0"];

      const responses = await Promise.all(
        statusList.map((status) => {
          const payload = {
            Loc_Code: user?.branch,
            Status: status,
            EmpCode: user?.EMPCODE,
          };

          console.log(`HOD Exit Payload - Status ${status}:`, payload);

          return postApi(API.LIST, payload);
        }),
      );

      const allRows: ExitRequest[] = [];

      responses.forEach((response, index) => {
        console.log(
          `HOD Exit Response - Status ${statusList[index]}:`,
          response?.data,
        );

        const result = getArray(
          response?.data?.Result ??
            response?.data?.result ??
            response?.data?.data ??
            response?.data,
        );

        result.forEach((item: any) => {
          allRows.push(mapExitRequest(item));
        });
      });

      // Remove duplicate records using UTD / Exit ID.
      const uniqueRows = Array.from(
        new Map(
          allRows.map((item, index) => [
            item.UTD ||
              item.EXIT_ID ||
              `${item.EMP_CODE}_${item.STATUS_CODE}_${index}`,
            item,
          ]),
        ).values(),
      );

      setRows(uniqueRows);
    } catch (error) {
      console.error("HOD Exit fetch error:", error);

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: getApiError(error),
        showConfirmButton: false,
        timer: 2500,
      });
    } finally {
      setLoading(false);
    }
  }, [user?.Comp_Code, user?.branch, user?.EMPCODE, postApi]);

  /* ---------------------------------------------------------------- */
  /* INITIAL FETCH                                                     */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (user?.Comp_Code && user?.branch) {
      fetchExitRequests();
    }
  }, [user?.Comp_Code, user?.branch, fetchExitRequests]);

  /* ---------------------------------------------------------------- */
  /* DASHBOARD COUNTS                                                  */
  /* ---------------------------------------------------------------- */

  const counts = useMemo(() => {
    return {
      Pending: rows.filter((item) => item.STATUS_CODE === 1).length,

      Approved: rows.filter(
        (item) =>
          item.STATUS_CODE === 2 ||
          item.STATUS_CODE === 3 ||
          item.STATUS_CODE === 4,
      ).length,

      Rejected: rows.filter((item) => item.STATUS_CODE === 0).length,

      All: rows.length,
    };
  }, [rows]);

  /* ---------------------------------------------------------------- */
  /* FILTERED DATA                                                     */
  /* ---------------------------------------------------------------- */

  const filteredRows = useMemo(() => {
    let result = rows;

    if (activeStatus === "Pending") {
      result = result.filter((item) => item.STATUS_CODE === 1);
    }

    if (activeStatus === "Approved") {
      result = result.filter(
        (item) =>
          item.STATUS_CODE === 2 ||
          item.STATUS_CODE === 3 ||
          item.STATUS_CODE === 4,
      );
    }

    if (activeStatus === "Rejected") {
      result = result.filter((item) => item.STATUS_CODE === 0);
    }

    const search = searchText.trim().toLowerCase();

    if (search) {
      result = result.filter((item) =>
        [
          item.EXIT_ID,
          item.EMP_CODE,
          item.EMP_NAME,
          item.DESIGNATION,
          item.DEPARTMENT,
          item.REASON,
          item.STATUS,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(search),
        ),
      );
    }

    return result;
  }, [rows, activeStatus, searchText]);

  /* ---------------------------------------------------------------- */
  /* RESET                                                             */
  /* ---------------------------------------------------------------- */

  const handleReset = () => {
    setSearchText("");
    setActiveStatus("Pending");
  };

  /* ---------------------------------------------------------------- */
  /* OPEN HOD APPROVAL PAGE                                            */
  /* ---------------------------------------------------------------- */

  const onRowDoubleClick = (row: any) => {
    const status = Number(row?.STATUS_CODE ?? row?.Status);

    // Rejected request - Read Only
    if (status === 0) {
      Swal.fire({
        icon: "info",
        title: "Rejected Request",
        html: `
          <div style="text-align: left;">
            <p><strong>Status:</strong> Rejected</p>
            <p><strong>Rejected By:</strong> ${row?.Rejected_By || "N/A"}</p>
            <p><strong>Reason:</strong> ${row?.Reject_Reason || "N/A"}</p>
            <p><strong>Stage:</strong> ${row?.Rejected_Stage || "N/A"}</p>
          </div>
        `,
        confirmButtonText: "View Details",
      });

      setFormData({
        ...row,
        readOnly: true,
      });

      router.push("/payroll/employee-exit-process/hod-approval");

      return;
    }

    // Approved by HOD / Sent to CEO / Completed - Read Only
    if (status === 2 || status === 3 || status === 4) {
      Swal.fire({
        icon: "info",
        title: "Read Only Mode",
        text:
          status === 2
            ? "This request has been approved by HOD. You can only view the details."
            : status === 3
              ? "This request has been sent to CEO. You can only view the details."
              : "This request has been completed. You can only view the details.",
        confirmButtonText: "OK",
      });

      setFormData({
        ...row,
        readOnly: true,
      });

      router.push("/payroll/employee-exit-process/hod-approval");

      return;
    }

    // Pending - Editable
    if (status === 1) {
      setFormData({
        ...row,
        readOnly: false,
      });

      router.push("/payroll/employee-exit-process/hod-approval");

      return;
    }

    Swal.fire({
      icon: "warning",
      title: "Cannot Edit",
      text: `Status ${status} - This request is no longer editable.`,
    });
  };

  /* ---------------------------------------------------------------- */
  /* RAISE EXIT                                                        */
  /* ---------------------------------------------------------------- */

  const NewEmployeeExit = () => {
    setFormData({});

    router.push("/payroll/employee-exit-process/raise-exit-for-employee");
  };

  /* ---------------------------------------------------------------- */
  /* EXCEL EXPORT                                                      */
  /* ---------------------------------------------------------------- */

  const handleExportExcel = () => {
    if (!filteredRows.length) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "info",
        title: "No data available to export",
        showConfirmButton: false,
        timer: 1800,
      });

      return;
    }

    const exportColumns = [
      { Header: "Exit ID", accessor: "EXIT_ID" },
      { Header: "Employee Code", accessor: "EMP_CODE" },
      { Header: "Employee Name", accessor: "EMP_NAME" },
      { Header: "Designation", accessor: "DESIGNATION" },
      { Header: "Department", accessor: "DEPARTMENT" },
      { Header: "Requested Date", accessor: "REQUEST_DATE" },
      { Header: "Joining Date", accessor: "Joining_Date" },
      { Header: "Left Date", accessor: "LEFT_DATE" },
      { Header: "Relieving Date", accessor: "Relieving_Date" },
      { Header: "Notice Period", accessor: "NOTICE_PERIOD" },
      { Header: "Reason", accessor: "REASON" },
      { Header: "Employee Feedback", accessor: "Exit_Feedback" },
      { Header: "Status", accessor: "STATUS" },
      { Header: "Reject Reason", accessor: "Reject_Reason" },
    ];

    handleExcelDownload(exportColumns, filteredRows);
  };

  /* ---------------------------------------------------------------- */
  /* TABLE COLUMNS                                                     */
  /* ---------------------------------------------------------------- */

const columns = useMemo(
  () => [
    {
      Header: "EMPLOYEE CODE",
      accessor: "EMP_CODE",
      minWidth: 110,
    },
    {
      Header: "EMPLOYEE NAME",
      accessor: "EMP_NAME",
      minWidth: 180,
      Cell: ({ value }: any) => (
        <span className="font-semibold text-slate-800 dark:text-slate-100">
          {value || "—"}
        </span>
      ),
    },
    {
      Header: "MOBILE",
      accessor: "MOBILE",
      minWidth: 115,
    },
    {
      Header: "DESIGNATION",
      accessor: "DESIGNATION",
      minWidth: 180,
    },
    {
      Header: "DEPARTMENT",
      accessor: "DEPARTMENT",
      minWidth: 120,
    },
    {
      Header: "JOINING DATE",
      accessor: "JOINING_DATE",
      minWidth: 115,
      Cell: ({ value }: any) => formatDate(value),
    },
    {
      Header: "LEFT DATE",
      accessor: "LEFT_DATE",
      minWidth: 115,
      Cell: ({ value }: any) => formatDate(value),
    },
    {
      Header: "RELIEVING DATE",
      accessor: "RELIEVING_DATE",
      minWidth: 125,
      Cell: ({ value }: any) => formatDate(value),
    },
    {
      Header: "REASON",
      accessor: "REASON",
      minWidth: 180,
    },
    {
      Header: "HOD REASON",
      accessor: "HOD_REASON",
      minWidth: 180,
    },
    {
      Header: "HR REASON",
      accessor: "HR_REASON",
      minWidth: 180,
    },
    {
      Header: "EMPLOYEE FEEDBACK",
      accessor: "EMPLOYEE_FEEDBACK",
      minWidth: 190,
    },
    {
      Header: "NOTICE PERIOD",
      accessor: "NOTICE_PERIOD",
      minWidth: 110,
      Cell: ({ value }: any) => (
        <span>{value ? `${value} days` : "—"}</span>
      ),
    },
    {
      Header: "STATUS",
      accessor: "STATUS_LABEL",
      minWidth: 130,
      Cell: ({ row }: any) => {
        const status = row.original.STATUS;

        const styles: any = {
          Pending:
            "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
          Approved:
            "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300",
          Rejected:
            "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300",
        };

        return (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              styles[status] || styles.Pending
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {row.original.STATUS_LABEL || status || "Unknown"}
          </span>
        );
      },
    },
    {
      Header: "REJECT REASON",
      accessor: "REJECT_REASON",
      minWidth: 180,
    },
    {
      Header: "REJECTED BY",
      accessor: "REJECTED_BY",
      minWidth: 130,
    },
  ],
  [],
);

  /* ---------------------------------------------------------------- */
  /* DASHBOARD CARDS                                                   */
  /* ---------------------------------------------------------------- */

  const dashboardCards = [
    {
      key: "Pending",
      title: "Pending",
      count: counts.Pending,
      description: "Waiting for your decision",
      icon: Clock3,
      color: "text-amber-700",
      dot: "bg-amber-600",
    },
    {
      key: "Approved",
      title: "Approved",
      count: counts.Approved,
      description: "Moved on to HR",
      icon: CheckCircle2,
      color: "text-green-700",
      dot: "bg-green-600",
    },
    {
      key: "Rejected",
      title: "Rejected",
      count: counts.Rejected,
      description: "Closed by HOD",
      icon: XCircle,
      color: "text-red-700",
      dot: "bg-red-600",
    },
    {
      key: "All",
      title: "All requests",
      count: counts.All,
      description: "Every exit this year",
      icon: Users,
      color: "text-indigo-600",
      dot: "bg-indigo-600",
    },
  ];

  /* ---------------------------------------------------------------- */
  /* UI                                                                */
  /* ---------------------------------------------------------------- */

  return (
    <div className="min-h-screen min-w-0 bg-[#f8fafc] p-3 dark:bg-[#0b1220] sm:p-4">
      <HashloaderComponent isLoading={loading} />

      <div className="mx-auto max-w-[1800px] space-y-5">
        {/* HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold text-slate-900 dark:text-slate-100">
              HOD view
            </h1>

            <p className="mt-1 max-w-[750px] text-[13px] text-slate-500 dark:text-slate-400">
              Exit requests waiting for the reporting manager. Open one to
              approve or reject, or raise an exit on an employee&apos;s behalf.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AButton
              onClick={NewEmployeeExit}
              className="inline-flex h-[40px] items-center gap-2 rounded-lg bg-indigo-600 px-5 text-[12px] font-semibold text-white transition hover:bg-indigo-700"
            >
              <Plus size={15} />
              Raise exit for employee
            </AButton>
          </div>
        </div>

        {/* DASHBOARD CARDS */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardCards.map((card: any) => {
            const Icon = card.icon;

            const selected = activeStatus === card.key;

            return (
              <button
                key={card.key}
                type="button"
                onClick={() => setActiveStatus(card.key as ActiveStatus)}
                className={`rounded-2xl border bg-white p-4 text-left transition dark:bg-slate-900 ${
                  selected
                    ? "border-indigo-500 ring-1 ring-indigo-500 shadow-sm"
                    : "border-slate-200 hover:border-indigo-300 dark:border-slate-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${card.dot}`} />

                    <span className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">
                      {card.title}
                    </span>
                  </div>

                  <Icon size={17} className={card.color} />
                </div>

                <p className="mt-2 text-[27px] font-bold leading-tight text-slate-900 dark:text-white">
                  {card.count}
                </p>

                <p className="mt-2 text-[12px] text-slate-500 dark:text-slate-400">
                  {card.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* REQUEST TABLE */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {/* TABLE TOOLBAR */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <div>
              <h2 className="text-[14px] font-bold text-slate-800 dark:text-slate-100">
                {filteredRows.length} exit requests
              </h2>

              <p className="mt-0.5 text-[11px] text-slate-400">
                {activeStatus === "All"
                  ? "Showing all exit requests"
                  : `Showing ${activeStatus.toLowerCase()} requests`}
              </p>
            </div>
          </div>

          {/* TABLE */}

          {filteredRows.length > 0 ? (
            <div className="p-3">
              <DataTable
                columns={columns}
                data={filteredRows}
                onRowDoubleClick={onRowDoubleClick}
                filterPosition="FilterData"
                numericFilterColumns={[]}
                showTopSearch={true}
                showExcelExport={true}
                resetFilters={true}
                showColumnFilters={true}
                showPageSizeInFooter={true}
              />
            </div>
          ) : (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-4 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                <FileText size={25} className="text-slate-400" />
              </div>

              <p className="text-[14px] font-bold text-slate-700 dark:text-slate-200">
                No exit requests found
              </p>

              <p className="mt-1 max-w-[350px] text-[12px] text-slate-400">
                {searchText
                  ? "Try changing your search keyword."
                  : `There are no ${activeStatus.toLowerCase()} exit requests available.`}
              </p>

              <button
                type="button"
                onClick={fetchExitRequests}
                className="mt-4 text-[12px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Refresh requests
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
