"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useToast } from "@/app/hooks/useToast";
import Toast from "@/components/ui/Toast";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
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

const STATUS_OPTIONS = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "Y", label: "Approve" },
  { value: "N", label: "Reject" },
];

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

export default function EmployeeGatepassApprovalPage() {
  const user = useCurrentUser() as any;
  const userRef = useRef<any>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();

  const [dates, setDates] = useState({
    DATE_FROM: getCurrentDate(1),
    DATE_TO: getCurrentDate(0),
    status: "ALL",
  });
  const [selectedrowdata, setsellectedrowdata] = useState<any[]>([]);
  const [tabledata, setTabledata] = useState<any[]>([]);
  const [isClicked, setIsClicked] = useState(false);

  const handleFilterChange = (name: string, value: any) => {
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
        `${process.env.NEXT_PUBLIC_URL}/Mobile/getGatePassEmployee`,
        {
          params: {
            MANAGER_CODE: activeUser?.EMPCODE,
            DATE_FROM: dates.DATE_FROM,
            DATE_TO: dates.DATE_TO,
            isLatest: 1,
          },
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setTabledata(result.data?.Result || []);
      setsellectedrowdata([]);
    } catch (error) {
      console.error("Error occurred while making the get request:", error);
      showSideAlert("Failed to fetch gatepass records", "error");
    } finally {
      setIsClicked(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code && user?.EMPCODE) {
      showdata();
    }
  }, [user?.Comp_Code, user?.EMPCODE]);

  const handleApprovalAction = async (approveFlag: "Y" | "N") => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code || !activeUser?.EMPCODE) {
      showSideAlert("User session missing. Please refresh.", "warning");
      return;
    }

    if (!selectedrowdata || selectedrowdata.length === 0) {
      showSideAlert("Please select at least one gatepass", "warning");
      return;
    }

    const utd = selectedrowdata
      .map((item) => item?.id ?? item?.UTD ?? item?.rowData?.UTD)
      .filter((val) => val !== undefined && val !== null && val !== "");

    if (utd.length === 0) {
      showSideAlert("Invalid gatepass selection", "warning");
      return;
    }

    setIsClicked(true);
    try {
      await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/Mobile/approveGatePass`,
        {
          params: {
            Comp_Code: activeUser?.Comp_Code,
            RPA_Managercode: activeUser?.EMPCODE,
            APPROVE: approveFlag,
            UTD: utd,
          },
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      showSideAlert(
        approveFlag === "Y"
          ? "Gatepass approved successfully"
          : "Gatepass rejected successfully",
        "success"
      );
      setsellectedrowdata([]);
      await showdata();
    } catch (error) {
      console.error("Error occurred while making the get request:", error);
      showSideAlert(
        approveFlag === "Y"
          ? "Failed to approve gatepass"
          : "Failed to reject gatepass",
        "error"
      );
    } finally {
      setIsClicked(false);
    }
  };

  const filteredData = useMemo(() => {
    return tabledata.filter((row) => {
      if (dates.status && dates.status !== "ALL") {
        const isUserRejected = row?.REJ_STAT == "1";
        const stat = row?.FINAL_STAT;
        if (
          dates.status === "PENDING" &&
          (isUserRejected || (stat !== null && stat !== undefined && stat !== ""))
        ) {
          return false;
        }
        if (dates.status === "Y" && (isUserRejected || stat !== "Y")) {
          return false;
        }
        if (dates.status === "N" && !isUserRejected && stat !== "N") {
          return false;
        }
      }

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
          if (value == 0) gpTypeText = "Personal";
          else if (value == 1) gpTypeText = "Official";
          else if (value == 2) gpTypeText = "Interbranch";
          return <span>{gpTypeText}</span>;
        },
      },
      {
        Header: "Return Status",
        accessor: "RETURN_STAT",
        align: "center",
        Cell: ({ value }: any) => {
          if (value === 0 || value === "0") return <span>No</span>;
          if (value === 1 || value === "1") return <span>Yes</span>;
          return <span>{value ?? "—"}</span>;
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
        Header: "Status",
        accessor: "FINAL_STAT",
        align: "center",
        Cell: ({ value, row }: any) => {
          let statusText = "";
          if (row?.original?.REJ_STAT == "1") {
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
              className={`inline-flex items-center px-3.5 py-1 rounded-lg text-lg font-semibold border whitespace-nowrap ${isApprove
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
    ],
    []
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Approver grid
          </h1>
          <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
            Gatepasses waiting at your level. Select rows, then approve or reject.
          </p>
        </div>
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
                handleInputChange={handleFilterChange}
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
                handleInputChange={handleFilterChange}
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 sm:w-[190px]">
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Status
              </label>
              <Eselect
                name="status"
                option={STATUS_OPTIONS}
                initialValue={dates.status}
                handleInputChange={handleFilterChange}
                placeholder="Select Status"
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

      {/* Table Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
        <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
          {filteredData.length} gatepasses
        </div>

        <ServiceTablePagination
          columns={columns}
          data={filteredData}
          check={dates.status !== "Y" && dates.status !== "N"}
          isRowSelectable={(row: any) =>
            row?.REJ_STAT != "1" &&
            (row?.FINAL_STAT === null ||
              row?.FINAL_STAT === undefined ||
              row?.FINAL_STAT === "")
          }
          selectValue="UTD"
          setsellectedrowdata={setsellectedrowdata}
          showTopSearch={true}
          searchPlaceholder="Search name, code, reason..."
          showExcelExport={true}
          showColumnFilters={false}
          height="360px"
          containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-4 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-4 [&_td]:!text-[13px] [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
        />

        {/* Bottom Approve / Reject Action Bar */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            {selectedrowdata.length > 0
              ? `${selectedrowdata.length} gatepass${selectedrowdata.length > 1 ? "es" : ""} selected`
              : "Select gatepasses"}
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 w-full sm:w-auto">
            <AButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleApprovalAction("N")}
              className="w-full sm:w-auto !h-10 sm:!h-11 !px-5 !text-sm !rounded-lg justify-center !border-rose-300 dark:!border-rose-800 !text-rose-600 dark:!text-rose-400 hover:!bg-rose-50 dark:hover:!bg-rose-950/30 cursor-pointer"
            >
              Reject
            </AButton>

            <AButton
              type="button"
              variant="primary"
              size="sm"
              onClick={() => handleApprovalAction("Y")}
              className="w-full sm:w-auto !h-10 sm:!h-11 !px-6 !text-sm !rounded-lg justify-center !bg-emerald-600 hover:!bg-emerald-700 !text-white cursor-pointer"
            >
              Approve
            </AButton>
          </div>
        </div>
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
