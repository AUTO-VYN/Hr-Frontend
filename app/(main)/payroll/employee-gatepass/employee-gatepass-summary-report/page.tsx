"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useDateRange } from "@/app/hooks/use-date-range";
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

function getCurrentDate(monthsBack = 0) {
  const today = new Date();
  today.setMonth(today.getMonth() - monthsBack);
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateDisplay(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

export default function EmployeeGatepassSummaryReportPage() {
  const user = useCurrentUser() as any;
  const userRef = useRef<any>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();
  const globalDateRange = useDateRange();

  const [currentDate] = useState(getCurrentDate(0));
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
  const [locationFilter, setLocationFilter] = useState("ALL");
  const [tabledata, setTabledata] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleDateChange = (name: string, value: string) => {
    setDates((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLocationChange = (_name: string, value: any) => {
    setLocationFilter(value ? String(value) : "ALL");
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
        `${process.env.NEXT_PUBLIC_URL}/Mobile/getGatePassSummaryReport`,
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

      setTabledata(result.data?.Result || []);
      setLocationFilter("ALL");
    } catch (error) {
      console.error("Error occurred while fetching summary report:", error);
      showSideAlert("Failed to fetch gatepass summary report", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code && user?.EMPCODE) {
      showdata();
    }
  }, [user?.Comp_Code, user?.EMPCODE]);

  const locationOptions = useMemo(() => {
    const unique = Array.from(
      new Set(
        tabledata
          .map((item) => item?.Location_Name)
          .filter((loc) => loc !== null && loc !== undefined && loc !== "")
      )
    );
    return [
      { value: "ALL", label: "All Locations" },
      ...unique.map((loc) => ({ value: String(loc), label: String(loc) })),
    ];
  }, [tabledata]);

  const filteredData = useMemo(() => {
    if (!locationFilter || locationFilter === "ALL") return tabledata;
    return tabledata.filter(
      (item) => String(item?.Location_Name || "") === locationFilter
    );
  }, [tabledata, locationFilter]);

  const totals = useMemo(() => {
    return filteredData.reduce(
      (acc, item) => ({
        OFFICIAL: acc.OFFICIAL + (Number(item?.OFFICIAL) || 0),
        PERSONAL: acc.PERSONAL + (Number(item?.PERSONAL) || 0),
        UNKNOWN_COUNT: acc.UNKNOWN_COUNT + (Number(item?.UNKNOWN_COUNT) || 0),
        GRAND_TOTAL: acc.GRAND_TOTAL + (Number(item?.GRAND_TOTAL) || 0),
        TODAY_OFFICIAL:
          acc.TODAY_OFFICIAL + (Number(item?.TODAY_OFFICIAL) || 0),
        TODAY_PERSONAL:
          acc.TODAY_PERSONAL + (Number(item?.TODAY_PERSONAL) || 0),
        TODAY_UNKNOWN: acc.TODAY_UNKNOWN + (Number(item?.TODAY_UNKNOWN) || 0),
        TODAY_GRAND_TOTAL:
          acc.TODAY_GRAND_TOTAL + (Number(item?.TODAY_GRAND_TOTAL) || 0),
      }),
      {
        OFFICIAL: 0,
        PERSONAL: 0,
        UNKNOWN_COUNT: 0,
        GRAND_TOTAL: 0,
        TODAY_OFFICIAL: 0,
        TODAY_PERSONAL: 0,
        TODAY_UNKNOWN: 0,
        TODAY_GRAND_TOTAL: 0,
      }
    );
  }, [filteredData]);

  const rangeLabel = `${formatDateDisplay(dates.DATE_FROM)} TO ${formatDateDisplay(
    dates.DATE_TO
  )}`;
  const todayLabel = formatDateDisplay(currentDate);

  const columns = useMemo(
    () => [
      {
        Header: "Employee Name",
        accessor: "EMPLOYEE_NAME",
        align: "left",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "Employee Location",
        accessor: "Location_Name",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: rangeLabel,
        columns: [
          {
            Header: "Official",
            accessor: "OFFICIAL",
            align: "center",
            Cell: ({ value }: any) => (
              <span className="tabular-nums">{value ?? 0}</span>
            ),
          },
          {
            Header: "Personal",
            accessor: "PERSONAL",
            align: "center",
            Cell: ({ value }: any) => (
              <span className="tabular-nums">{value ?? 0}</span>
            ),
          },
          {
            Header: "Unknown",
            accessor: "UNKNOWN_COUNT",
            align: "center",
            Cell: ({ value }: any) => (
              <span className="tabular-nums">{value ?? 0}</span>
            ),
          },
          {
            Header: "Grand Total",
            accessor: "GRAND_TOTAL",
            align: "center",
            Cell: ({ value }: any) => (
              <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                {value ?? 0}
              </span>
            ),
          },
        ],
      },
      {
        Header: todayLabel,
        columns: [
          {
            Header: "Official",
            accessor: "TODAY_OFFICIAL",
            align: "center",
            Cell: ({ value }: any) => (
              <span className="tabular-nums">{value ?? 0}</span>
            ),
          },
          {
            Header: "Personal",
            accessor: "TODAY_PERSONAL",
            align: "center",
            Cell: ({ value }: any) => (
              <span className="tabular-nums">{value ?? 0}</span>
            ),
          },
          {
            Header: "Unknown",
            accessor: "TODAY_UNKNOWN",
            align: "center",
            Cell: ({ value }: any) => (
              <span className="tabular-nums">{value ?? 0}</span>
            ),
          },
          {
            Header: "Grand Total",
            accessor: "TODAY_GRAND_TOTAL",
            align: "center",
            Cell: ({ value }: any) => (
              <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {value ?? 0}
              </span>
            ),
          },
        ],
      },
    ],
    [rangeLabel, todayLabel]
  );

  const exportColumns = useMemo(
    () => [
      { Header: "Employee Name", accessor: "EMPLOYEE_NAME" },
      { Header: "Employee Location", accessor: "Location_Name" },
      { Header: `${rangeLabel} Official`, accessor: "OFFICIAL" },
      { Header: `${rangeLabel} Personal`, accessor: "PERSONAL" },
      { Header: `${rangeLabel} Unknown`, accessor: "UNKNOWN_COUNT" },
      { Header: `${rangeLabel} Grand Total`, accessor: "GRAND_TOTAL" },
      { Header: `${todayLabel} Official`, accessor: "TODAY_OFFICIAL" },
      { Header: `${todayLabel} Personal`, accessor: "TODAY_PERSONAL" },
      { Header: `${todayLabel} Unknown`, accessor: "TODAY_UNKNOWN" },
      { Header: `${todayLabel} Grand Total`, accessor: "TODAY_GRAND_TOTAL" },
    ],
    [rangeLabel, todayLabel]
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="min-w-0">
        <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Summary report
        </h1>
        <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
          Gatepass count per employee by type, for the period and for today.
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

            <div className="min-w-0 sm:w-[200px]">
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Location
              </label>
              <Eselect
                name="location"
                option={locationOptions}
                initialValue={locationFilter}
                handleInputChange={handleLocationChange}
                placeholder="All Locations"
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
            Showing {formatDateDisplay(dates.DATE_FROM)} to{" "}
            {formatDateDisplay(dates.DATE_TO)}
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
        <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
          {filteredData.length} employees
        </div>

        <ServiceTablePagination
          columns={columns}
          columnsDownload={exportColumns}
          data={filteredData}
          check={false}
          initialPageSize={30}
          showTopSearch={true}
          searchPlaceholder="Search employee or branch..."
          showExcelExport={true}
          showColumnFilters={false}
          height="420px"
          containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-4 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-4 [&_td]:!text-[13px] [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80 [&_thead_tr:first-child_th:nth-child(3)]:!border-l [&_thead_tr:first-child_th:nth-child(3)]:!border-slate-200 dark:[&_thead_tr:first-child_th:nth-child(3)]:!border-slate-800 [&_thead_tr:first-child_th:nth-child(3)]:!text-center [&_thead_tr:first-child_th:nth-child(3)>div]:!justify-center [&_thead_tr:first-child_th:nth-child(4)]:!border-l [&_thead_tr:first-child_th:nth-child(4)]:!border-slate-200 dark:[&_thead_tr:first-child_th:nth-child(4)]:!border-slate-800 [&_thead_tr:first-child_th:nth-child(4)]:!bg-indigo-50/50 dark:[&_thead_tr:first-child_th:nth-child(4)]:!bg-indigo-950/20 [&_thead_tr:first-child_th:nth-child(4)]:!text-indigo-600 dark:[&_thead_tr:first-child_th:nth-child(4)]:!text-indigo-400 [&_thead_tr:first-child_th:nth-child(4)]:!text-center [&_thead_tr:first-child_th:nth-child(4)>div]:!justify-center [&_thead_tr:nth-child(2)_th:nth-child(3)]:!border-l [&_thead_tr:nth-child(2)_th:nth-child(3)]:!border-slate-200 dark:[&_thead_tr:nth-child(2)_th:nth-child(3)]:!border-slate-800 [&_thead_tr:nth-child(2)_th:nth-child(7)]:!border-l [&_thead_tr:nth-child(2)_th:nth-child(7)]:!border-slate-200 dark:[&_thead_tr:nth-child(2)_th:nth-child(7)]:!border-slate-800 [&_thead_tr:nth-child(2)_th:nth-child(n+7)]:!bg-indigo-50/50 dark:[&_thead_tr:nth-child(2)_th:nth-child(n+7)]:!bg-indigo-950/20 [&_tbody_td:nth-child(3)]:!border-l [&_tbody_td:nth-child(3)]:!border-slate-200 dark:[&_tbody_td:nth-child(3)]:!border-slate-800 [&_tbody_td:nth-child(7)]:!border-l [&_tbody_td:nth-child(7)]:!border-slate-200 dark:[&_tbody_td:nth-child(7)]:!border-slate-800 [&_tbody_td:nth-child(n+7)]:!bg-indigo-50/25 dark:[&_tbody_td:nth-child(n+7)]:!bg-indigo-950/10"
        />

        {/* Period & Today Totals Bar */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-xs sm:text-sm">
          <div className="font-semibold text-slate-900 dark:text-white">
            Total ({filteredData.length} employees)
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-slate-600 dark:text-slate-300">
            <span>
              <strong className="text-slate-800 dark:text-slate-100">
                Period:
              </strong>{" "}
              Official {totals.OFFICIAL} · Personal {totals.PERSONAL} · Unknown{" "}
              {totals.UNKNOWN_COUNT} ·{" "}
              <strong className="text-slate-900 dark:text-white">
                Grand Total {totals.GRAND_TOTAL}
              </strong>
            </span>
            <span>
              <strong className="text-indigo-600 dark:text-indigo-400">
                Today:
              </strong>{" "}
              Official {totals.TODAY_OFFICIAL} · Personal{" "}
              {totals.TODAY_PERSONAL} · Unknown {totals.TODAY_UNKNOWN} ·{" "}
              <strong className="text-indigo-600 dark:text-indigo-400">
                Grand Total {totals.TODAY_GRAND_TOTAL}
              </strong>
            </span>
          </div>
        </div>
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
