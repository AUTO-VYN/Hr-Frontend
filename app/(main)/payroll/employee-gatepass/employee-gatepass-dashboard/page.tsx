
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { Search, Table2 } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useDateRange } from "@/app/hooks/use-date-range";
import DataTable from "@/components/Templates/reacttable";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import HashloaderComponent from "@/components/Templates/hashloader";
import { Chart } from "@/components/atoms/charts";

// --------------------------------------------------
// API CONFIGURATION
// --------------------------------------------------

const GATEPASS_DASHBOARD_API = "/Mobile/getGatePassDashboard";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type FilterType =
  | "TOTAL"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "OUTSIDE";

type GatepassRecord = {
  UTD?: string | number;
  EMP_NAME?: string;
  GP_TYPE?: number;
  FINAL_STAT?: string | null;
  REQ_DATE?: string;
  [key: string]: any;
};

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const OFFICIAL = "#4f46e5";
const PERSONAL = "#f59e0b";

const VIEW_OPTIONS = [
  { value: "0", label: "Graphical View" },
  { value: "1", label: "Table View" },
];

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const toInputDate = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const getCurrentDate = (monthsBack = 0) => {
  const today = new Date();
  today.setMonth(today.getMonth() - monthsBack);
  return toInputDate(today);
};

const displayDate = (value: string) => {
  if (!value) return "";
  const [y, m, d] = value.split("-");
  return `${d}-${m}-${y}`;
};

const formatDate = (value: any): string => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const getApiError = (error: any) =>
  error?.response?.data?.message ||
  error?.response?.data?.Message ||
  error?.message ||
  "Unable to fetch gate pass dashboard.";

const showSideAlert = (
  message: string,
  type: "success" | "error" | "warning" | "info" = "info",
) => {
  Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3500,
    timerProgressBar: true,
  }).fire({ icon: type, title: message });
};

/**
 * Parses a full datetime or a time-only value combined with request date.
 */
const parseDateTime = (value: any, baseDate?: string): Date | null => {
  if (!value) return null;

  const direct = new Date(value);

  if (!Number.isNaN(direct.getTime())) return direct;

  const match = String(value)
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);

  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridian = match[3]?.toUpperCase();

  if (meridian === "PM" && hours < 12) hours += 12;
  if (meridian === "AM" && hours === 12) hours = 0;

  const base = baseDate ? new Date(baseDate) : new Date();

  if (Number.isNaN(base.getTime())) return null;

  base.setHours(hours, minutes, 0, 0);

  return base;
};

const formatTime = (d: Date | null) =>
  d
    ? d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : "";

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

const isPending = (r: GatepassRecord) =>
  r.FINAL_STAT === null || r.FINAL_STAT === undefined;

const isApproved = (r: GatepassRecord) => r.FINAL_STAT === "Y";

const isRejected = (r: GatepassRecord) => r.FINAL_STAT === "N";

const isOfficial = (r: GatepassRecord) => Number(r.GP_TYPE) === 1;

const getOutTime = (r: GatepassRecord) =>
  parseDateTime(
    r.OUT_TIME ?? r.OUTTIME ?? r.Out_Time ?? r.GATE_OUT_TIME,
    r.REQ_DATE,
  );

const getInTime = (r: GatepassRecord) =>
  parseDateTime(
    r.IN_TIME ?? r.INTIME ?? r.In_Time ?? r.GATE_IN_TIME,
    r.REQ_DATE,
  );

const getDueTime = (r: GatepassRecord) =>
  parseDateTime(
    r.DUE_TIME ??
      r.EXPECTED_IN_TIME ??
      r.EXP_IN_TIME ??
      r.RETURN_TIME ??
      r.TO_TIME,
    r.REQ_DATE,
  );

// --------------------------------------------------
// SMALL UI PIECES
// --------------------------------------------------

const Card = ({
  children,
  className = "",
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) => (
  <div
    onClick={onClick}
    className={`min-w-0 rounded-xl border border-[#dce5f1] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.03)] dark:border-slate-700 dark:bg-slate-900 ${className}`}
  >
    {children}
  </div>
);

const CardTitle = ({ title, sub }: { title: string; sub?: string }) => (
  <p className="text-[14px] font-bold text-[#152b4b] dark:text-slate-100">
    {title}
    {sub && (
      <span className="ml-1.5 font-normal text-[#64748b] dark:text-slate-400">
        · {sub}
      </span>
    )}
  </p>
);

const LegendDot = ({ color, label }: { color: string; label: string }) => (
  <span className="inline-flex items-center gap-1.5 text-[13px] text-[#64748b] dark:text-slate-400">
    <span
      className="h-2.5 w-2.5 rounded-[3px]"
      style={{ background: color }}
    />
    {label}
  </span>
);

const KpiCard = ({
  label,
  value,
  dot,
  valueClass,
  active,
  clickable,
  onClick,
}: {
  label: string;
  value: number;
  dot: string;
  valueClass: string;
  active: boolean;
  clickable: boolean;
  onClick: () => void;
}) => (
  <Card
    onClick={clickable ? onClick : undefined}
    className={`p-4 transition ${
      clickable ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-md" : ""
    } ${active ? "!border-indigo-500 ring-1 ring-indigo-500" : ""}`}
  >
    <div className="flex items-center gap-2">
      <span className="h-2 w-2 rounded-full" style={{ background: dot }} />
      <span className="text-[13px] font-semibold text-[#64748b] dark:text-slate-400">
        {label}
      </span>
    </div>

    <p className={`mt-1.5 text-[28px] font-bold leading-none ${valueClass}`}>
      {value}
    </p>
  </Card>
);

// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

export default function GatePassDashboardPage() {
  const user = useCurrentUser();
  const globalDateRange = useDateRange();

  const [dates, setDates] = useState({
    DATE_FROM: globalDateRange?.from || getCurrentDate(1),
    DATE_TO: globalDateRange?.to || getCurrentDate(),
  });

  const [appliedRange, setAppliedRange] = useState({
    from: dates.DATE_FROM,
    to: dates.DATE_TO,
  });

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [viewType, setViewType] = useState("0");
  const [selectedType, setSelectedType] = useState<FilterType>("TOTAL");

  const recent: GatepassRecord[] = useMemo(
    () => (Array.isArray(result?.recent) ? result.recent : []),
    [result],
  );

  // --------------------------------------------------
  // FETCH
  // --------------------------------------------------

  const loadDashboard = useCallback(async () => {
    if (!user?.Comp_Code) {
      showSideAlert(
        "Company information missing. Please login again.",
        "warning",
      );
      return;
    }

    if (!user?.branch) {
      showSideAlert("Branch information missing.", "warning");
      return;
    }

    if (!dates.DATE_FROM || !dates.DATE_TO) {
      showSideAlert("Please select both dates.", "warning");
      return;
    }

    if (dates.DATE_FROM > dates.DATE_TO) {
      showSideAlert("Date from cannot be after date to.", "warning");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}${GATEPASS_DASHBOARD_API}`,
        {
          params: {
            userLocation: user?.branch,
            DATE_FROM: dates.DATE_FROM,
            DATE_TO: dates.DATE_TO,
          },
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        },
      );

      setResult(res?.data?.Result || null);
      setAppliedRange({
        from: dates.DATE_FROM,
        to: dates.DATE_TO,
      });
      setSelectedType("TOTAL");
    } catch (error: any) {
      console.error("Error loading dashboard:", error);
      setResult(null);

      Swal.fire({
        icon: "error",
        title: "Dashboard failed",
        text: getApiError(error),
      });
    } finally {
      setLoading(false);
    }
  }, [
    user?.Comp_Code,
    user?.branch,
    user?.name,
    dates.DATE_FROM,
    dates.DATE_TO,
  ]);

  // Initial load once the user is available
  useEffect(() => {
    if (user?.Comp_Code && user?.branch) {
      loadDashboard();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.Comp_Code, user?.branch]);

  const handleDateChange = (name: string, value: string) => {
    setDates((prev) => ({ ...prev, [name]: value }));
  };

  // --------------------------------------------------
  // OUTSIDE NOW
  // --------------------------------------------------

  const outsideNow = useMemo(() => {
    const now = new Date();

    return recent
      .filter((r) => isApproved(r) && getOutTime(r) && !getInTime(r))
      .map((r) => {
        const due = getDueTime(r);

        return {
          ...r,
          outTime: getOutTime(r),
          dueTime: due,
          overdue: !!due && due.getTime() < now.getTime(),
        };
      });
  }, [recent]);

  // --------------------------------------------------
  // FILTERED DATA
  // --------------------------------------------------

  const filteredData = useMemo(() => {
    switch (selectedType) {
      case "PENDING":
        return recent.filter(isPending);

      case "APPROVED":
        return recent.filter(isApproved);

      case "REJECTED":
        return recent.filter(isRejected);

      case "OUTSIDE": {
        const outsideKeys = new Set(outsideNow.map((r) => r.UTD));
        return recent.filter((r) => outsideKeys.has(r.UTD));
      }

      default:
        return recent;
    }
  }, [recent, selectedType, outsideNow]);

  const sortedTableData = useMemo(() => {
    return [...filteredData].sort(
      (a, b) => Number(a.UTD || 0) - Number(b.UTD || 0),
    );
  }, [filteredData]);

  const handleCardClick = (type: FilterType) => {
    setSelectedType((prev) => (prev === type ? "TOTAL" : type));
  };

  // --------------------------------------------------
  // SUMMARY
  // --------------------------------------------------

  const summary = useMemo(
    () => ({
      total: result?.summary?.TOTAL ?? recent.length,
      pending: result?.summary?.PENDING ?? recent.filter(isPending).length,
      approved: result?.summary?.APPROVED ?? recent.filter(isApproved).length,
      rejected: result?.summary?.REJECTED ?? recent.filter(isRejected).length,
    }),
    [result, recent],
  );

  // --------------------------------------------------
  // CHART DATA
  // --------------------------------------------------

  const statusBars = useMemo(
    () => [
      {
        label: "Pending",
        value: filteredData.filter(isPending).length,
        color: "#f59e0b",
      },
      {
        label: "Approved",
        value: filteredData.filter(isApproved).length,
        color: "#16a34a",
      },
      {
        label: "Rejected",
        value: filteredData.filter(isRejected).length,
        color: "#dc2626",
      },
    ],
    [filteredData],
  );

  const typeStats = useMemo(() => {
    const official = filteredData.filter(isOfficial).length;
    const personal = filteredData.length - official;

    const pct = (n: number) =>
      filteredData.length
        ? Math.round((n / filteredData.length) * 100)
        : 0;

    return {
      official,
      personal,
      officialPct: pct(official),
      personalPct: pct(personal),
    };
  }, [filteredData]);

  const hourBars = useMemo(() => {
    const hours = filteredData
      .map((r) => getOutTime(r)?.getHours())
      .filter((h): h is number => typeof h === "number");

    if (hours.length === 0) return [];

    const min = Math.min(...hours);
    const max = Math.max(...hours);

    return Array.from({ length: max - min + 1 }, (_, i) => {
      const hour = min + i;

      return {
        label: `${hour % 12 === 0 ? 12 : hour % 12}${hour >= 12 ? "p" : "a"}`,
        value: hours.filter((h) => h === hour).length,
      };
    });
  }, [filteredData]);

  const employeeBars = useMemo(() => {
    const map = new Map<
      string,
      { name: string; official: number; personal: number }
    >();

    filteredData.forEach((r) => {
      const name = r.EMP_NAME || "Unknown";

      const entry = map.get(name) || {
        name,
        official: 0,
        personal: 0,
      };

      if (isOfficial(r)) {
        entry.official += 1;
      } else {
        entry.personal += 1;
      }

      map.set(name, entry);
    });

    return Array.from(map.values())
      .map((e) => ({
        ...e,
        total: e.official + e.personal,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }, [filteredData]);

  // --------------------------------------------------
  // TABLE COLUMNS
  // --------------------------------------------------

  const columns = [
    { Header: "UTD", accessor: "UTD" },
    { Header: "Employee Name", accessor: "EMP_NAME" },
    {
      Header: "Gate Pass Type",
      accessor: "GP_TYPE",
      Cell: ({ value }: any) => (Number(value) === 0 ? "Personal" : "Official"),
    },
    {
      Header: "Status",
      accessor: "FINAL_STAT",
      Cell: ({ value }: any) => {
        if (value === null || value === undefined) return "Pending";
        if (value === "Y") return "Approved";
        if (value === "N") return "Rejected";
        return value;
      },
    },
    {
      Header: "Request Date",
      accessor: "REQ_DATE",
      Cell: ({ value }: any) => formatDate(value),
    },
  ];

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="min-h-screen min-w-0 bg-[#f5f8fc] p-3 transition-colors dark:bg-[#0b1220] sm:p-4 lg:p-5">
      <HashloaderComponent isLoading={loading} />

      <div className="mx-auto max-w-[1800px] space-y-4">
        {/* HEADER */}

        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold leading-tight text-[#152b4b] dark:text-slate-100 sm:text-[23px]">
              Dashboard
            </h1>

            <p className="mt-0.5 text-[13px] text-[#64748b] dark:text-slate-400">
              Gatepass volume, approvals and who is out right now.
            </p>
          </div>
        </div>

        {/* FILTERS */}

        <Card className="p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-[220px_220px_200px_auto]">
              <Einput
                name="DATE_FROM"
                type="date"
                title="Date from"
                value={dates.DATE_FROM}
                handleInputChange={handleDateChange}
                className="h-[41px] w-full"
              />

              <Einput
                name="DATE_TO"
                type="date"
                title="Date to"
                value={dates.DATE_TO}
                handleInputChange={handleDateChange}
                className="h-[41px] w-full"
              />

              <Eselect
                className="h-[41px] w-full"
                title="View Type"
                option={VIEW_OPTIONS}
                name="viewType"
                initialValue={viewType}
                handleInputChange={(_: string, value: string) =>
                  setViewType(value)
                }
              />

              <AButton
                type="button"
                onClick={loadDashboard}
                disabled={loading}
                className="inline-flex h-[41px] w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-7 text-[13px] font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <Search size={15} />
                Show
              </AButton>
            </div>

            <p className="text-[13px] text-[#64748b] dark:text-slate-400">
              Showing {displayDate(appliedRange.from)} to{" "}
              {displayDate(appliedRange.to)}
            </p>
          </div>
        </Card>

        {/* KPI CARDS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <KpiCard
            label="Total requests"
            value={summary.total}
            dot="#4f46e5"
            valueClass="text-[#152b4b] dark:text-slate-100"
            active={selectedType === "TOTAL"}
            clickable={viewType === "0"}
            onClick={() => handleCardClick("TOTAL")}
          />

          <KpiCard
            label="Pending"
            value={summary.pending}
            dot="#b45309"
            valueClass="text-amber-700"
            active={selectedType === "PENDING"}
            clickable={viewType === "0"}
            onClick={() => handleCardClick("PENDING")}
          />

          <KpiCard
            label="Approved"
            value={summary.approved}
            dot="#16a34a"
            valueClass="text-green-700"
            active={selectedType === "APPROVED"}
            clickable={viewType === "0"}
            onClick={() => handleCardClick("APPROVED")}
          />

          <KpiCard
            label="Rejected"
            value={summary.rejected}
            dot="#b91c1c"
            valueClass="text-red-700"
            active={selectedType === "REJECTED"}
            clickable={viewType === "0"}
            onClick={() => handleCardClick("REJECTED")}
          />

          <KpiCard
            label="Out right now"
            value={outsideNow.length}
            dot="#f59e0b"
            valueClass="text-[#152b4b] dark:text-slate-100"
            active={selectedType === "OUTSIDE"}
            clickable={viewType === "0"}
            onClick={() => handleCardClick("OUTSIDE")}
          />
        </div>

        {viewType === "0" ? (
          <>
            {/* CHARTS ROW */}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {/* STATUS-WISE */}

              <Card className="p-5">
                <CardTitle title="Status-wise" sub="requests" />

                <div className="mt-4">
                  <Chart
                    type="column"
                    height={260}
                    categories={statusBars.map((item) => item.label)}
                    series={[
                      {
                        name: "Requests",
                        data: statusBars.map((item) => ({
                          y: item.value,
                          color: item.color,
                        })),
                      },
                    ]}
                    showLegend={false}
                    showDataLabels={true}
                    gridlines={false}
                  />
                </div>
              </Card>

              {/* TYPE-WISE */}

              <Card className="p-5">
                <CardTitle title="Type-wise" sub="requests" />

                <div className="mt-4">
                  <Chart
                    type="donut"
                    height={260}
                    data={[
                      {
                        name: "Official",
                        y: typeStats.official,
                        color: OFFICIAL,
                      },
                      {
                        name: "Personal",
                        y: typeStats.personal,
                        color: PERSONAL,
                      },
                    ]}
                    showLegend={true}
                    legendPosition="bottom"
                    showDataLabels={true}
                    innerSize="65%"
                  />
                </div>
              </Card>

              {/* OUT-TIME PATTERN */}

              <Card className="p-5">
                <CardTitle title="Out-time pattern" sub="by hour" />

                {hourBars.length === 0 ? (
                  <div className="flex h-[240px] items-center justify-center text-center text-[12px] text-[#64748b] dark:text-slate-400">
                    No out-time data available for this selection.
                  </div>
                ) : (
                  <div className="mt-4">
                    <Chart
                      type="column"
                      height={260}
                      categories={hourBars.map((item) => item.label)}
                      series={[
                        {
                          name: "Gate Passes",
                          data: hourBars.map((item) => item.value),
                          color: OFFICIAL,
                        },
                      ]}
                      showLegend={false}
                      showDataLabels={true}
                      gridlines={false}
                    />
                  </div>
                )}
              </Card>
            </div>

            {/* BOTTOM ROW */}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.45fr_1fr]">
              {/* EMPLOYEE-WISE */}

              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <CardTitle title="Employee-wise" />

                  <div className="flex items-center gap-4">
                    <LegendDot color={OFFICIAL} label="Official" />
                    <LegendDot color={PERSONAL} label="Personal" />
                  </div>
                </div>

                {employeeBars.length === 0 ? (
                  <p className="py-10 text-center text-[12px] text-[#64748b] dark:text-slate-400">
                    No gatepass records for this selection.
                  </p>
                ) : (
                  <div className="mt-4">
                    <Chart
                      type="bar"
                      height={Math.max(280, employeeBars.length * 48)}
                      categories={employeeBars.map((emp) => emp.name)}
                      series={[
                        {
                          name: "Official",
                          data: employeeBars.map((emp) => emp.official),
                          color: OFFICIAL,
                        },
                        {
                          name: "Personal",
                          data: employeeBars.map((emp) => emp.personal),
                          color: PERSONAL,
                        },
                      ]}
                      stacked="normal"
                      showLegend={false}
                      showDataLabels={true}
                      gridlines={false}
                    />
                  </div>
                )}
              </Card>

              {/* OUTSIDE THE PREMISES */}

              <Card className="self-start overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#e8edf5] px-5 py-4 dark:border-slate-700">
                  <CardTitle title="Outside the premises now" />

                  <span className="text-[13px] text-[#64748b] dark:text-slate-400">
                    {outsideNow.length} employees
                  </span>
                </div>

                {outsideNow.length === 0 ? (
                  <p className="py-10 text-center text-[12px] text-[#64748b] dark:text-slate-400">
                    Nobody is outside right now.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#e8edf5] dark:divide-slate-700">
                    {outsideNow.map((emp, index) => (
                      <li
                        key={`${emp.UTD}-${index}`}
                        className="flex items-center justify-between gap-3 px-5 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[12px] font-bold text-indigo-600 dark:bg-indigo-950">
                            {getInitials(emp.EMP_NAME)}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-semibold text-[#152b4b] dark:text-slate-100">
                              {emp.EMP_NAME}
                            </p>

                            <p className="text-[12px] text-[#64748b] dark:text-slate-400">
                              {isOfficial(emp) ? "Official" : "Personal"} · out{" "}
                              {formatTime(emp.outTime)}
                            </p>
                          </div>
                        </div>

                        {emp.dueTime && (
                          <span
                            className={`shrink-0 text-[13px] font-bold ${
                              emp.overdue
                                ? "text-red-700"
                                : "text-[#64748b] dark:text-slate-400"
                            }`}
                          >
                            {emp.overdue ? "Overdue · " : ""}due{" "}
                            {formatTime(emp.dueTime)}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </>
        ) : (
          /* TABLE VIEW */

          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-[#e8edf5] p-4 dark:border-slate-700">
              <Table2 size={16} className="text-indigo-600" />

              <span className="text-[13px] font-semibold text-[#152b4b] dark:text-slate-100">
                Gate Pass Requests ({filteredData.length} records)
              </span>
            </div>

            <div className="p-2">
              {filteredData.length > 0 ? (
                <DataTable
                  columns={columns}
                  data={sortedTableData}
                  showTopSearch={true}
                  showExcelExport={true}
                  resetFilters={true}
                  showColumnFilters={true}
                  showPageSizeInFooter={true}
                  onRowDoubleClick={(row: any) => {
                    console.log("Row double clicked:", row);
                  }}
                  filterPosition="FilterData"
                  numericFilterColumns={[]}
                />
              ) : (
                <div className="flex h-40 flex-col items-center justify-center">
                  <Table2
                    size={32}
                    className="mb-2 text-slate-300 dark:text-slate-600"
                  />

                  <p className="text-[13px] text-[#64748b] dark:text-slate-400">
                    No data available for table view
                  </p>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
