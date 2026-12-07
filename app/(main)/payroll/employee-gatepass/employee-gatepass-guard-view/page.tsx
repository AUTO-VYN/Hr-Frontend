"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useToast } from "@/app/hooks/useToast";
import Toast from "@/components/ui/Toast";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import ServiceTablePagination from "@/components/Templates/reacttable";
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

function formatTimeCell(value: any) {
  if (!value) return "—";
  const date = new Date(value);
  if (isNaN(date.getTime())) return String(value);
  return date
    .toLocaleString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
    .replace(",", "");
}

type GuardTab = "ALL" | "PENDING_OUT" | "PENDING_IN" | "COMPLETE";

export default function EmployeeGatepassGuardViewPage() {
  const user = useCurrentUser() as any;
  const userRef = useRef<any>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();

  const [dates, setDates] = useState({
    DATE_FROM: getCurrentDate(1),
    DATE_TO: getCurrentDate(0),
  });
  const [tabledata, setTabledata] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<GuardTab>("ALL");
  const [isClicked, setIsClicked] = useState(false);

  const handleDateChange = (name: string, value: any) => {
    setDates((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const showdata = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code || !activeUser?.EMPCODE) return;
    setIsClicked(true);
    try {
      const result = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/Mobile/getGatePassEmployeeGuard`,
        {
          params: {
            empCode: user?.EMPCODE,
            platform: "web",
            userLocation: user?.branch,
            isLatest: 1,
            Status: 1, // 1, 2, ya 3
          },
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setTabledata(result.data?.Result || []);
    } catch (error) {
      console.error("Error occurred while making the get request:", error);
      showSideAlert("Failed to fetch guard gatepass list", "error");
    } finally {
      setIsClicked(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code && user?.EMPCODE) {
      showdata();
    }
  }, [user?.Comp_Code, user?.EMPCODE]);

  const handleGuardInOut = async (utd: any, type: "IN" | "OUT") => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code || !activeUser?.EMPCODE) {
      showSideAlert("User session missing. Please refresh.", "warning");
      return;
    }
    if (!utd) {
      showSideAlert("Invalid gatepass ID", "warning");
      return;
    }

    setIsClicked(true);
    try {
      await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/Mobile/gatePassInOut`,
        {
          params: {
            UTD: row.UTD || row.utd,      // Gate Pass ka UTD
            GEL_EMPCODE: user?.EMPCODE,   // Guard / Logged-in user ka EmpCode
            TYPE: "OUT",                  // "OUT" (Gate Out) ya "IN" (Gate In)
            isLatest: 1,
          },
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      showSideAlert(
        type === "OUT"
          ? "Employee OUT marked successfully"
          : "Employee IN marked successfully",
        "success"
      );
      await showdata();
    } catch (error) {
      console.error("Error occurred while making the get request:", error);
      showSideAlert(
        type === "OUT" ? "Failed to mark OUT" : "Failed to mark IN",
        "error"
      );
    } finally {
      setIsClicked(false);
    }
  };

  const dateFilteredData = useMemo(() => {
    return tabledata.filter((row) => {
      const rawDate = row?.REQ_DATE || row?.GP_DATE || row?.OUT_DATE || row?.CREATED_AT;
      if (rawDate && (dates.DATE_FROM || dates.DATE_TO)) {
        const parsed = new Date(rawDate);
        if (!isNaN(parsed.getTime()) && parsed.getFullYear() > 2000) {
          const rowIso = parsed.toISOString().slice(0, 10);
          if (dates.DATE_FROM && rowIso < dates.DATE_FROM) return false;
          if (dates.DATE_TO && rowIso > dates.DATE_TO) return false;
        }
      }
      return true;
    });
  }, [tabledata, dates]);

  const counts = useMemo(() => {
    let pendingOut = 0;
    let pendingIn = 0;
    let complete = 0;

    dateFilteredData.forEach((row) => {
      if (row?.ACT_OUT_TIME === null || row?.ACT_OUT_TIME === undefined) {
        pendingOut += 1;
      } else if (row?.ACT_OUT_TIME !== null && row?.RETURN_STAT === 1) {
        pendingIn += 1;
      } else {
        complete += 1;
      }
    });

    return { pendingOut, pendingIn, complete };
  }, [dateFilteredData]);

  const filteredData = useMemo(() => {
    if (activeTab === "ALL") return dateFilteredData;
    return dateFilteredData.filter((row) => {
      const isPendingOut =
        row?.ACT_OUT_TIME === null || row?.ACT_OUT_TIME === undefined;
      const isPendingIn =
        !isPendingOut && row?.RETURN_STAT === 1;

      if (activeTab === "PENDING_OUT") return isPendingOut;
      if (activeTab === "PENDING_IN") return isPendingIn;
      return !isPendingOut && !isPendingIn;
    });
  }, [dateFilteredData, activeTab]);

  const toggleTab = (tab: GuardTab) => {
    setActiveTab((prev) => (prev === tab ? "ALL" : tab));
  };

  const columns = useMemo(
    () => [
      {
        Header: "UTD",
        accessor: "UTD",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">
            {value ?? "—"}
          </span>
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
          let gpTypeText = "—";
          if (value === 0 || value === "0") gpTypeText = "Personal";
          else if (value === 1 || value === "1") gpTypeText = "Official";
          else if (value === 2 || value === "2") gpTypeText = "Interbranch";
          return <span>{gpTypeText}</span>;
        },
      },
      {
        Header: "Return Status",
        accessor: "RETURN_STAT",
        align: "center",
        Cell: ({ value }: any) => {
          let statusText = "—";
          if (value === null || value === undefined) statusText = "Pending";
          else if (value === 0 || value === "0") statusText = "No";
          else if (value === 1 || value === "1") statusText = "YES";
          return <span>{statusText}</span>;
        },
      },
      {
        Header: "Out Time",
        accessor: "OUT_TIME",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{formatTimeCell(value)}</span>
        ),
      },
      {
        Header: "Return Time",
        accessor: "IN_TIME",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{formatTimeCell(value)}</span>
        ),
      },
      {
        Header: "Reason",
        accessor: "REASON",
        align: "left",
        Cell: ({ value }: any) => (
          <span className="max-w-[260px] truncate inline-block" title={value || ""}>
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "Approved By",
        accessor: "APPR_1_CODE_A",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: "Action",
        accessor: "act_out_time",
        align: "center",
        Cell: ({ row }: any) => {
          const { ACT_OUT_TIME, RETURN_STAT, UTD } = row.original;

          if (ACT_OUT_TIME === null || ACT_OUT_TIME === undefined) {
            return (
              <AButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleGuardInOut(UTD, "OUT")}
                className="!h-9 !px-4 !text-sm !font-semibold !rounded-lg !border-[#f59e0b]/40 !text-[#B45309] dark:!text-[#fbbf24] !bg-[#f59e0b]/10 hover:!bg-[#f59e0b]/20 cursor-pointer"
              >
                OUT
              </AButton>
            );
          }

          if (ACT_OUT_TIME !== null && RETURN_STAT === 1) {
            return (
              <AButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleGuardInOut(UTD, "IN")}
                className="!h-9 !px-4 !text-sm !font-semibold !rounded-lg !border-indigo-300 dark:!border-indigo-700 !text-indigo-700 dark:!text-indigo-400 !bg-indigo-500/10 hover:!bg-indigo-500/20 cursor-pointer"
              >
                IN
              </AButton>
            );
          }

          return <span className="text-slate-400">—</span>;
        },
      },
    ],
    []
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="min-w-0">
        <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Guard view
        </h1>
        <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
          Log employees going out and coming back in against approved gatepasses.
        </p>
      </div>

      {/* Filter Bar Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-end gap-3 sm:gap-4 flex-1">
            <div className="min-w-0 sm:w-[175px]">
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Date from
              </label>
              <Einput
                name="DATE_FROM"
                type="date"
                value={dates.DATE_FROM}
                handleInputChange={handleDateChange}
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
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
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
              />
            </div>

            <div className="col-span-2 sm:col-span-1">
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

      {/* 3 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => toggleTab("PENDING_OUT")}
          className={`text-left rounded-2xl border bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all cursor-pointer ${activeTab === "PENDING_OUT"
            ? "border-indigo-500 ring-1 ring-indigo-500/30"
            : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-[#f59e0b] shrink-0" />
            <span>Pending out</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {counts.pendingOut}
          </div>
          <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Approved, not yet at the gate
          </div>
        </button>

        <button
          type="button"
          onClick={() => toggleTab("PENDING_IN")}
          className={`text-left rounded-2xl border bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all cursor-pointer ${activeTab === "PENDING_IN"
            ? "border-indigo-500 ring-1 ring-indigo-500/30"
            : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
            <span>Pending in</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {counts.pendingIn}
          </div>
          <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Out at gate, waiting return
          </div>
        </button>

        <button
          type="button"
          onClick={() => toggleTab("COMPLETE")}
          className={`text-left rounded-2xl border bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all cursor-pointer ${activeTab === "COMPLETE"
            ? "border-indigo-500 ring-1 ring-indigo-500/30"
            : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>Complete</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {counts.complete}
          </div>
          <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Returned, no-return or closed
          </div>
        </button>
      </div>

      {/* Table Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
            {filteredData.length} gatepasses
          </div>
          {activeTab !== "ALL" && (
            <button
              type="button"
              onClick={() => setActiveTab("ALL")}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Show all ({dateFilteredData.length})
            </button>
          )}
        </div>

        <ServiceTablePagination
          columns={columns}
          data={filteredData}
          check={false}
          showTopSearch={true}
          searchPlaceholder="Search name, code, reason..."
          showExcelExport={true}
          showColumnFilters={false}
          height="360px"
          containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-4 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-4 [&_td]:!text-[13px] [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
        />
      </div>

      <HashloaderComponent isLoading={isClicked} />
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={hideToast}
      />
    </div>
  );
}
