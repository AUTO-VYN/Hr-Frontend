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
import ATextArea from "@/components/atoms/textArea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

function formatDate(dateString: any) {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return String(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

function formatDisplayDate(dateStr: string) {
  if (!dateStr) return "—";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function formatTimeCell(value: any) {
  if (!value) return "";
  const str = String(value);
  if (str.length < 16) return str;
  const timePart = str.substring(11, 16);
  const [hourStr, minuteStr] = timePart.split(":");
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (isNaN(hour) || isNaN(minute)) return str;

  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function HrListingGatepassPage() {
  const user = useCurrentUser() as any;
  const userRef = useRef<any>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();

  const [tabledata, setTabledata] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [isDialogOpen2, setIsDialogOpen2] = useState(false);
  const [selectedUTD, setSelectedUTD] = useState<any>(null);

  const [dates, setDates] = useState({
    DATE_FROM: getCurrentDate(1),
    DATE_TO: getCurrentDate(0),
  });

  const [formData, setFormData] = useState({
    Location: "",
    Remark: "",
  });

  const handleDateFilterChange = (name: string, value: any) => {
    setDates((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFormChange = (name: string, value: any) => {
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const TableData = async () => {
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
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/mobile/getGatePassDataForHr`,
        {
          params: {
            loc_code: formData?.Location || activeUser?.branch,
            Login_Empcode: activeUser?.EMPCODE,
          },
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );

      setTabledata(response?.data?.Result || []);
    } catch (error) {
      console.error(error);
      showSideAlert("Failed to fetch HR gatepass listing", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code && user?.EMPCODE) {
      TableData();
    }
  }, [user?.Comp_Code, user?.EMPCODE]);

  const handleOnClick = async (row: any) => {
    const confirmed = await Swal.fire({
      icon: "warning",
      title: "Are you sure?",
      text: "Do you really want to close this gatepass?",
      confirmButtonText: "Yes",
      cancelButtonText: "No",
      showCancelButton: true,
      allowOutsideClick: false,
      allowEscapeKey: true,
      backdrop: true,
    });

    if (!confirmed.isConfirmed) {
      return;
    }

    setSelectedUTD(row?.utd ?? row?.UTD ?? null);
    setFormData((prev) => ({
      ...prev,
      Remark: "",
    }));
    setIsDialogOpen2(true);
  };

  const handleSubmit = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code || !activeUser?.EMPCODE) {
      showSideAlert("User session missing. Please refresh.", "warning");
      return;
    }

    if (!formData?.Remark?.trim()) {
      showSideAlert("Please enter a remark", "warning");
      return;
    }

    setIsClicked(true);
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/mobile/closeGatepassReqByHR`,
        {
          LOC_CODE: activeUser?.branch,
          REM: formData?.Remark.trim(),
          UTD: selectedUTD,
          EMPCODE: activeUser?.EMPCODE,
        },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );

      if (result.data?.Status === true) {
        showSideAlert("Gatepass closed successfully.", "success");
        setIsDialogOpen2(false);
        setSelectedUTD(null);
        await TableData();
      } else {
        showSideAlert(
          result.data?.Message || "Failed to close gatepass.",
          "error"
        );
      }
    } catch (error) {
      console.error(error);
      showSideAlert("Something went wrong. Please try again", "error");
    } finally {
      setIsClicked(false);
    }
  };

  const filteredData = useMemo(() => {
    return tabledata.filter((row) => {
      const rawDate = row?.REQ_DATE;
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
        Header: "SR NO.",
        accessor: (_row: any, index: number) => index + 1,
        align: "center",
      },
      {
        Header: "Emp Code",
        accessor: "EMPCODE",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{value || "—"}</span>
        ),
      },
      {
        Header: "Emp Name",
        accessor: "EMP_NAME",
        align: "left",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "Req Date",
        accessor: "REQ_DATE",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{formatDate(value)}</span>
        ),
      },
      {
        Header: "GatePass Type",
        accessor: "GP_TYPE",
        align: "center",
        Cell: ({ value }: any) => (
          <span>
            {value == 0
              ? "Personal"
              : value == 1
              ? "Official"
              : value == 2
              ? "InterBranch"
              : " "}
          </span>
        ),
      },
      {
        Header: "RETURN STATUS",
        accessor: "RETURN_STAT",
        align: "center",
        Cell: ({ value }: any) => (
          <span>{value == 0 ? "NO" : value == 1 ? "YES" : " "}</span>
        ),
      },
      {
        Header: "FROM LOCATION",
        accessor: "FROM_LOCATION",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: "INTERBRANCH LOCATION",
        accessor: "INTERBRANCH_LOCATION",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: "OUT TIME",
        accessor: "OUT_TIME",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{formatTimeCell(value)}</span>
        ),
      },
      {
        Header: "ACT OUT TIME",
        accessor: "ACT_OUT_TIME",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{formatTimeCell(value)}</span>
        ),
      },
      {
        Header: "ACT IN TIME",
        accessor: "ACT_IN_TIME",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{formatTimeCell(value)}</span>
        ),
      },
      {
        Header: "Actions",
        accessor: "utd",
        align: "center",
        Cell: ({ row }: any) => (
          <AButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleOnClick(row.original)}
            className="!h-9 !px-4 !text-sm !font-semibold !rounded-lg !border-rose-300 dark:!border-rose-800 !text-rose-600 dark:!text-rose-400 hover:!bg-rose-50 dark:hover:!bg-rose-950/30 cursor-pointer"
          >
            Close
          </AButton>
        ),
      },
    ],
    []
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="min-w-0">
        <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          HR listing
        </h1>
        <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
          Every gatepass with actual gate times. Close passes that were never returned at the gate.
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
                handleInputChange={handleDateFilterChange}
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
                handleInputChange={handleDateFilterChange}
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
              />
            </div>

            <div className="w-full sm:w-auto">
              <AButton
                type="button"
                variant="primary"
                size="sm"
                onClick={TableData}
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
          check={false}
          showTopSearch={true}
          searchPlaceholder="Search name, code, reason..."
          showExcelExport={true}
          showColumnFilters={false}
          height="420px"
          containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-4 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-4 [&_td]:!text-[13px] [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
        />
      </div>

      {/* Close Remark Dialog */}
      <Dialog open={isDialogOpen2} onOpenChange={setIsDialogOpen2}>
        <DialogContent className="w-[95vw] max-w-[540px] p-5 sm:p-6 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white">
              Enter Close Remark
            </DialogTitle>
            <DialogDescription className="pt-3 space-y-4">
              <ATextArea
                title="Remark"
                name="Remark"
                value={formData?.Remark}
                rows={4}
                handleInputChange={handleFormChange}
              />
              <div className="flex justify-end gap-2.5 pt-1">
                <AButton
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDialogOpen2(false)}
                  className="!h-10 !px-4 !text-sm !rounded-lg cursor-pointer"
                >
                  Cancel
                </AButton>
                <AButton
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleSubmit}
                  className="!h-10 !px-5 !text-sm !rounded-lg !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
                >
                  SUBMIT
                </AButton>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      <HashloaderComponent isLoading={isLoading || isClicked} />
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={hideToast}
      />
    </div>
  );
}
