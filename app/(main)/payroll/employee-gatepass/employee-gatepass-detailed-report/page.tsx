"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { LayoutGrid, Table as TableIcon } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useDateRange } from "@/app/hooks/use-date-range";
import { useToast } from "@/app/hooks/useToast";
import Toast from "@/components/ui/Toast";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import ServiceTablePagination from "@/components/Templates/reacttable";
import CardView from "@/components/Templates/card";
import HashloaderComponent from "@/components/Templates/hashloader";

function showSideAlert(
  message: string,
  type: "success" | "warning" | "error" | "info"
) {
  const ToastAlert = Swal.mixin({
    toast: true,
    position: "bottom-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    customClass: {
      container: "side-alert-container",
      popup: `side-alert-${type}`,
      title: "side-alert-title",
      icon: "side-alert-icon",
    },
  });

  ToastAlert.fire({
    icon: type,
    title: message,
  });
}

function getCurrentDate(monthsBack = 0) {
  const today = new Date();
  today.setMonth(today.getMonth() - monthsBack);
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(dateStr: string) {
  if (!dateStr) return "—";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function formatTime12h(value: any) {
  if (!value) return "Pending";
  const date = new Date(value);
  if (isNaN(date.getTime())) return String(value);
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  const hours12 = (hours % 12 || 12).toString();
  return `${hours12}:${minutes} ${ampm}`;
}

type ReportTab = "ALL" | "PENDING" | "APPROVED" | "REJECTED";

export default function EmployeeGatepassDetailedReportPage() {
  const user = useCurrentUser() as any;
  const userRef = useRef<any>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();
  const globalDateRange = useDateRange();

  const [dates, setDates] = useState({
    DATE_FROM:
      globalDateRange?.DATE_FROM ||
      globalDateRange?.dateFrom ||
      getCurrentDate(1),
    DATE_TO:
      globalDateRange?.DATE_TO ||
      globalDateRange?.dateTo ||
      getCurrentDate(0),
  });
  const [tabledata, setTabledata] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<ReportTab>("ALL");
  const [viewMode, setViewMode] = useState<"table" | "card">("table");
  const [cardSearch, setCardSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleDateChange = (name: string, value: any) => {
    setDates((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const showdata = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code || !activeUser?.EMPCODE) {
      showSideAlert("User session missing. Please refresh.", "warning");
      return;
    }

    if (!dates.DATE_FROM || !dates.DATE_TO) {
      showSideAlert("Please select both Date from and Date to", "warning");
      return;
    }

    if (dates.DATE_FROM > dates.DATE_TO) {
      showSideAlert("Date from cannot be greater than Date to", "warning");
      return;
    }

    try {
      setIsLoading(true);
      const result = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/Mobile/getdetailedReport`,
        {
          params: {
            empCode: activeUser?.EMPCODE,
            platform: "web",
            userLocation: activeUser?.branch,
            DATE_FROM: dates.DATE_FROM,
            DATE_TO: dates.DATE_TO,
          },
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );

      const rawList = result.data?.Result || [];
      const formattedList = rawList.map((row: any) => ({
        ...row,
        ACT_OUT_TIME_FMT: formatTime12h(row?.ACT_OUT_TIME),
        ACT_IN_TIME_FMT: formatTime12h(row?.ACT_IN_TIME),
      }));

      setTabledata(formattedList);
    } catch (error) {
      console.error("Error occurred while making the get request:", error);
      showSideAlert("Failed to fetch detailed gatepass report", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code && user?.EMPCODE) {
      showdata();
    }
  }, [user?.Comp_Code, user?.EMPCODE]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;

    tabledata.forEach((row) => {
      const isUserRejected = row?.REJ_STAT == "1";
      const stat = row?.FINAL_STAT;

      if (isUserRejected || stat === "N") {
        rejected += 1;
      } else if (stat === "Y") {
        approved += 1;
      } else {
        pending += 1;
      }
    });

    return {
      total: tabledata.length,
      pending,
      approved,
      rejected,
    };
  }, [tabledata]);

  const filteredData = useMemo(() => {
    if (activeTab === "ALL") return tabledata;
    return tabledata.filter((row) => {
      const isUserRejected = row?.REJ_STAT == "1";
      const stat = row?.FINAL_STAT;
      const isRejected = isUserRejected || stat === "N";
      const isApproved = !isUserRejected && stat === "Y";

      if (activeTab === "REJECTED") return isRejected;
      if (activeTab === "APPROVED") return isApproved;
      return !isRejected && !isApproved;
    });
  }, [tabledata, activeTab]);

  const toggleTab = (tab: ReportTab) => {
    setActiveTab((prev) => (prev === tab ? "ALL" : tab));
  };

  const renderApproverStatus = (value: any, approverName: any) => {
    if (!approverName) return <span></span>;
    if (value === null || value === undefined) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border !bg-[#f59e0b]/15 !text-[#B45309] dark:!text-[#fbbf24] !border-[#f59e0b]/30">
          Pending
        </span>
      );
    }
    if (value === 0) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border !bg-rose-500/15 !text-rose-700 dark:!text-rose-400 !border-rose-500/30">
          Rejected
        </span>
      );
    }
    if (value === 1) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border !bg-emerald-500/15 !text-emerald-700 dark:!text-emerald-400 !border-emerald-500/30">
          Approved
        </span>
      );
    }
    return <span>{value}</span>;
  };

  const columns1 = useMemo(
    () => [
      {
        Header: "Date",
        accessor: "REQ_DATE",
        align: "center",
        Cell: ({ value }: any) => {
          if (!value) return <span></span>;
          const date = new Date(value);
          if (isNaN(date.getTime())) return <span>{String(value)}</span>;
          return (
            <span className="tabular-nums">
              {date.toLocaleDateString("en-GB")}
            </span>
          );
        },
      },
      {
        Header: "Emp. Code",
        accessor: "EMPCODE",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{value || "—"}</span>
        ),
      },
      {
        Header: "Emp. Name",
        accessor: "EMP_NAME",
        align: "left",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "GatePass Type",
        accessor: "GP_TYPE",
        align: "center",
        Cell: ({ value }: any) => {
          if (value === 0 || value === "0") return <span>Personal</span>;
          if (value === 1 || value === "1") return <span>Official</span>;
          if (value === 2 || value === "2") return <span>Interbranch</span>;
          return <span>Unknown</span>;
        },
      },
      {
        Header: "Location",
        accessor: "Location_Name",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: "Department",
        accessor: "Department",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: "Reason",
        accessor: "REASON",
        align: "left",
        Cell: ({ value }: any) => (
          <span className="max-w-[240px] truncate inline-block" title={value || ""}>
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "Status",
        accessor: "FINAL_STAT",
        width: 10,
        align: "center",
        Cell: ({ value, row }: any) => {
          let statusText = "";

          if (row.original.REJ_STAT == "1") {
            statusText = "Reject";
          } else if (value === null || value === undefined || value === "") {
            statusText = "Pending";
          } else if (value === "N") {
            statusText = "Reject";
          } else if (value === "Y") {
            statusText = "Approve";
          }

          const isApprove = statusText === "Approve";
          const isReject = statusText === "Reject";

          return (
            <span
              className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-semibold border whitespace-nowrap ${
                isApprove
                  ? "!bg-emerald-500/15 !text-emerald-700 dark:!text-emerald-400 !border-emerald-500/30"
                  : isReject
                  ? "!bg-rose-500/15 !text-rose-700 dark:!text-rose-400 !border-rose-500/30"
                  : "!bg-[#f59e0b]/15 !text-[#B45309] dark:!text-[#fbbf24] !border-[#f59e0b]/30"
              }`}
            >
              {statusText || "—"}
            </span>
          );
        },
      },
      {
        Header: "Approver 1",
        accessor: "APPR_BY_1A",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: "Approver 1 Status",
        accessor: "APPR_STAT_1",
        align: "center",
        Cell: ({ value, row }: any) =>
          renderApproverStatus(value, row.original.APPR_BY_1A),
      },
      {
        Header: "Approver 2",
        accessor: "APPR_BY_2A",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: "Approver 2 Status",
        accessor: "APPR_STAT_2",
        align: "center",
        Cell: ({ value, row }: any) =>
          renderApproverStatus(value, row.original.APPR_BY_2A),
      },
      {
        Header: "Approver 3",
        accessor: "APPR_BY_3A",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: "Approver 3 Status",
        accessor: "APPR_STAT_3",
        align: "center",
        Cell: ({ value, row }: any) =>
          renderApproverStatus(value, row.original.APPR_BY_3A),
      },
      {
        Header: "Out Guard",
        accessor: "APPR_BY_1B",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: "In Guard",
        accessor: "APPR_BY_2B",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: "Guard Out Time",
        accessor: "ACT_OUT_TIME",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{formatTime12h(value)}</span>
        ),
      },
      {
        Header: "Guard In Time",
        accessor: "ACT_IN_TIME",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{formatTime12h(value)}</span>
        ),
      },
      {
        Header: "Return Status",
        accessor: "RETURN_STAT",
        align: "center",
        Cell: ({ value }: any) => {
          if (value === null || value === undefined) return <span>Pending</span>;
          if (value === 0 || value === "0") return <span>No</span>;
          if (value === 1 || value === "1") return <span>YES</span>;
          return <span>{value}</span>;
        },
      },
    ],
    []
  );

  const columnsDownload = useMemo(
    () =>
      columns1.map((col) => {
        if (col.accessor === "ACT_OUT_TIME") {
          return { Header: "Guard Out Time", accessor: "ACT_OUT_TIME_FMT" };
        }
        if (col.accessor === "ACT_IN_TIME") {
          return { Header: "Guard In Time", accessor: "ACT_IN_TIME_FMT" };
        }
        return col;
      }),
    [columns1]
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="min-w-0">
        <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Detailed report
        </h1>
        <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
          Full trail of each gatepass — approvals, guards on duty and actual times.
        </p>
      </div>

      {/* Filter Bar Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-end gap-3 sm:gap-4 flex-1">
            <div className="min-w-0 sm:w-[175px]">
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Date from
              </label>
              <Einput
                name="DATE_FROM"
                type="date"
                value={dates.DATE_FROM}
                handleInputChange={handleDateChange}
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
              />
            </div>

            <div className="min-w-0 sm:w-[175px]">
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Date to
              </label>
              <Einput
                name="DATE_TO"
                type="date"
                value={dates.DATE_TO}
                handleInputChange={handleDateChange}
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
              />
            </div>

            <div className="w-full sm:w-auto">
              <AButton
                type="button"
                variant="primary"
                size="sm"
                onClick={showdata}
                className="w-full sm:w-auto !h-11 !px-5 !text-sm !rounded-lg justify-center !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
              >
                Show
              </AButton>
            </div>
          </div>

          <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap self-start lg:self-end lg:pb-2.5">
            Showing {formatDisplayDate(dates.DATE_FROM)} to{" "}
            {formatDisplayDate(dates.DATE_TO)}
          </div>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setActiveTab("ALL")}
          className={`text-left rounded-2xl border bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all cursor-pointer ${
            activeTab === "ALL"
              ? "border-indigo-500 ring-1 ring-indigo-500/30"
              : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
            <span>Total requests</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {counts.total}
          </div>
        </button>

        <button
          type="button"
          onClick={() => toggleTab("PENDING")}
          className={`text-left rounded-2xl border bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all cursor-pointer ${
            activeTab === "PENDING"
              ? "border-indigo-500 ring-1 ring-indigo-500/30"
              : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-[#f59e0b] shrink-0" />
            <span>Pending</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#B45309] dark:text-[#fbbf24] mt-1.5 tabular-nums">
            {counts.pending}
          </div>
        </button>

        <button
          type="button"
          onClick={() => toggleTab("APPROVED")}
          className={`text-left rounded-2xl border bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all cursor-pointer ${
            activeTab === "APPROVED"
              ? "border-indigo-500 ring-1 ring-indigo-500/30"
              : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>Approved</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1.5 tabular-nums">
            {counts.approved}
          </div>
        </button>

        <button
          type="button"
          onClick={() => toggleTab("REJECTED")}
          className={`text-left rounded-2xl border bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all cursor-pointer ${
            activeTab === "REJECTED"
              ? "border-indigo-500 ring-1 ring-indigo-500/30"
              : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
            <span>Rejected</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-rose-600 dark:text-rose-400 mt-1.5 tabular-nums">
            {counts.rejected}
          </div>
        </button>
      </div>

      {/* Table / Card View Container */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
            {filteredData.length} gatepasses
          </div>

        </div>

      
          <ServiceTablePagination
            columns={columns1}
            columnsDownload={columnsDownload}
            data={filteredData}
            check={false}
            showTopSearch={true}
            searchPlaceholder="Search name, code, reason..."
            showExcelExport={true}
            showColumnFilters={true}
            showPageSizeInFooter={true}
            height="380px"
            containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-4 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-4 [&_td]:!text-[13px] [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
          />
     
      </div>

      <HashloaderComponent isLoading={isLoading} />
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={hideToast}
      />
    </div>
  );
}
