"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { ArrowLeft } from "lucide-react";
import {
  LuClock,
  LuCircleX,
  LuClipboardCheck,
  LuBanknote,
  LuWallet,
  LuTrendingUp,
  LuUsers,
} from "react-icons/lu";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useDateRange } from "@/app/hooks/use-date-range";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import { Chart } from "@/components/atoms/charts";
import { StatCard } from "@/components/Templates/card";
import HashloaderComponent from "@/components/Templates/hashloader";

const COLORS = {
  accent: "#FF5944",
  navy: "#0B1F3A",
  blue: "#37A9DD",
  green: "#22C55E",
  yellow: "#FBB040",
  red: "#EF4444",
  purple: "#8B5CF6",
  teal: "#14B8A6",
  gray: "#94A3B8",
};

const CHART_COLORS = [
  "#4F46E5",
  COLORS.yellow,
  COLORS.green,
  COLORS.blue,
  COLORS.purple,
  COLORS.teal,
  COLORS.red,
];

const formatCurrency = (value: any) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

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

function getInitials(name: any) {
  if (!name) return "EM";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return String(name).substring(0, 2).toUpperCase();
}

export default function LoanAdvanceDashboardPage() {
  const user = useCurrentUser();
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const globalDateRange = useDateRange();
  const [isClicked, setIsClicked] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [_branchOptions, setBranchOptions] = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);

  useEffect(() => {
    const checkDark = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const [dates, setDates] = useState({
    DATE_FROM:
      globalDateRange?.dateFrom || globalDateRange?.DATE_FROM || getCurrentDate(1),
    DATE_TO:
      globalDateRange?.dateTo || globalDateRange?.DATE_TO || getCurrentDate(),
    branch: "ALL",
  });

  const handleDateChange = (name: string, value: any) => {
    setDates((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Fetch branch dropdown (preserved from old code)
  const fetchBranches = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/advDeduction/LoanApprover1`,
        {},
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setBranchOptions([
        { label: "All Branch", value: "ALL" },
        ...(result.data || []),
      ]);
    } catch (error) {
      console.error("Error fetching branches:", error);
    }
  };

  // Fetch dashboard data
  const getLoanAdvanceDashboardData = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    setIsClicked(true);
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/advDeduction/getLoanAdvanceDashboardData`,
        {
          DATE_FROM: dates.DATE_FROM,
          DATE_TO: dates.DATE_TO,
          location: activeUser?.branch,
        },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setDashboardData(result.data);
    } catch (error) {
      console.error("Error occurred while fetching dashboard data:", error);
    } finally {
      setIsClicked(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      fetchBranches();
      getLoanAdvanceDashboardData();
    }
  }, [user?.Comp_Code]);

  const summary = dashboardData?.summary || {};
  const typeWise = dashboardData?.typeWise || [];
  const statusWise = dashboardData?.statusWise || [];
  const branchWise = dashboardData?.branchWise || [];
  const monthWise = dashboardData?.monthWise || [];
  const topOutstanding = dashboardData?.topOutstanding || [];

  const statusColorMap: Record<string, string> = {
    Approved: COLORS.green,
    Rejected: COLORS.red,
    "Pending at Level 1": COLORS.yellow,
    "Pending at Level 2": COLORS.yellow,
    "Pending at Level 3": COLORS.yellow,
    Pending: COLORS.yellow,
  };

  const pieData = useMemo(
    () =>
      typeWise.map((t: any) => ({
        name: t.type,
        y: t.count,
        custom: { amount: t.amount },
      })),
    [typeWise]
  );

  const statusCategories = useMemo(
    () => statusWise.map((s: any) => s.status),
    [statusWise]
  );

  const statusSeries = useMemo(
    () => [
      {
        name: "Requests",
        data: statusWise.map((s: any) => ({
          y: s.count,
          color: statusColorMap[s.status] || COLORS.gray,
        })),
      },
    ],
    [statusWise]
  );

  const monthCategories = useMemo(
    () => monthWise.map((m: any) => m.month),
    [monthWise]
  );

  const monthSeries = useMemo(
    () => [
      {
        name: "Requested Amount",
        data: monthWise.map((m: any) => m.amount),
        color: COLORS.blue,
      },
    ],
    [monthWise]
  );

  const branchCategories = useMemo(
    () => branchWise.map((b: any) => b.branch),
    [branchWise]
  );

  const branchSeries = useMemo(
    () => [
      {
        name: "Sanctioned Amount",
        data: branchWise.map((b: any) => b.amount),
        color: COLORS.accent,
      },
      {
        name: "Outstanding",
        data: branchWise.map((b: any) => b.outstanding),
        color: COLORS.yellow,
      },
    ],
    [branchWise]
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-3xl font-medium tracking-tight text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
            Requests, sanctions and recoveries across branches for the selected period.
          </p>
        </div>

      </div>

      {/* Filter Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-end">
          <div className="lg:col-span-3">
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Date from
            </label>
            <Einput
              name="DATE_FROM"
              type="date"
              value={dates.DATE_FROM}
              handleInputChange={handleDateChange}
              className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Date to
            </label>
            <Einput
              name="DATE_TO"
              type="date"
              value={dates.DATE_TO}
              handleInputChange={handleDateChange}
              className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <AButton
              type="button"
              variant="primary"
              onClick={getLoanAdvanceDashboardData}
              className="w-full sm:w-auto !h-11 sm:!h-12 !px-6 !text-sm sm:!text-md !rounded-lg !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
            >
              Show
            </AButton>
            <span className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
              Showing {formatDateDisplay(dates.DATE_FROM)} to{" "}
              {formatDateDisplay(dates.DATE_TO)}
            </span>
          </div>
        </div>
      </div>

      {/* 8 Stat Cards using StatCard (card.tsx) with white bg & neutral border */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <StatCard
          title="Total Requests"
          count={summary.totalRequests ?? 0}
          variant="purple"
          icon={<LuUsers className="w-4 h-4" />}
          inactiveClassName="border-slate-200/90 dark:border-slate-800 hover:border-[#8b5cf6]"
          className="!bg-white dark:!bg-slate-900 cursor-default"
        />

        <StatCard
          title="Requested Amount"
          count={formatCurrency(summary.totalReqAmount)}
          variant="rose"
          icon={<LuWallet className="w-4 h-4" />}
          inactiveClassName="border-slate-200/90 dark:border-slate-800 hover:border-[#f43f5e]"
          className="!bg-white dark:!bg-slate-900 cursor-default"
        />

        <StatCard
          title="Sanctioned Amount"
          count={formatCurrency(summary.totalSancAmount)}
          variant="blue"
          icon={<LuBanknote className="w-4 h-4" />}
          inactiveClassName="border-slate-200/90 dark:border-slate-800 hover:border-[#0ea5e9]"
          className="!bg-white dark:!bg-slate-900 cursor-default"
        />

        <StatCard
          title="Total Received"
          count={formatCurrency(summary.totalReceived)}
          variant="emerald"
          icon={<LuBanknote className="w-4 h-4" />}
          inactiveClassName="border-slate-200/90 dark:border-slate-800 hover:border-[#10b981]"
          className="!bg-white dark:!bg-slate-900 cursor-default"
        />

        <StatCard
          title="Outstanding"
          count={formatCurrency(summary.totalOutstanding)}
          variant="indigo"
          icon={<LuTrendingUp className="w-4 h-4" />}
          inactiveClassName="border-slate-200/90 dark:border-slate-800 hover:border-[#6366f1]"
          className="!bg-white dark:!bg-slate-900 cursor-default"
        />

        <StatCard
          title="Pending"
          count={summary.pendingCount ?? 0}
          variant="amber"
          icon={<LuClock className="w-4 h-4" />}
          inactiveClassName="border-slate-200/90 dark:border-slate-800 hover:border-[#f59e0b]"
          className="!bg-white dark:!bg-slate-900 cursor-default"
        />

        <StatCard
          title="Approved"
          count={summary.approvedCount ?? 0}
          variant="emerald"
          icon={<LuClipboardCheck className="w-4 h-4" />}
          inactiveClassName="border-slate-200/90 dark:border-slate-800 hover:border-[#10b981]"
          className="!bg-white dark:!bg-slate-900 cursor-default"
        />

        <StatCard
          title="Rejected"
          count={summary.rejectedCount ?? 0}
          variant="rose"
          icon={<LuCircleX className="w-4 h-4" />}
          inactiveClassName="border-slate-200/90 dark:border-slate-800 hover:border-[#f43f5e]"
          className="!bg-white dark:!bg-slate-900 cursor-default"
        />
      </div>

      {/* Charts Row 1 using Chart (charts.tsx) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
            Loan vs Advance
          </h3>
          <Chart
            type="donut"
            innerSize="62%"
            data={pieData}
            colors={CHART_COLORS}
            height={290}
            showLegend={false}
            showDataLabels={true}
            options={{
              title: pieData.length > 0 ? {
                text: formatCurrency(summary.totalReqAmount),
                align: "center",
                verticalAlign: "middle",
                floating: true,
                y: -2,
                style: {
                  fontSize: "15px",
                  fontWeight: "700",
                  color: isDark ? "#F8FAFC" : "#0F172A",
                },
              } : { text: undefined },
              subtitle: pieData.length > 0 ? {
                text: "requested",
                align: "center",
                verticalAlign: "middle",
                floating: true,
                y: 16,
                style: {
                  fontSize: "11px",
                  color: isDark ? "#94A3B8" : "#64748B",
                },
              } : { text: undefined },
              tooltip: {
                outside: true,
                useHTML: true,
                formatter: function () {
                  const pt: any = (this as any).point;
                  const amt = formatCurrency(pt?.custom?.amount || 0);
                  return `<div style="padding:2px 4px;">
                    <div style="font-weight:700;margin-bottom:2px;">${pt?.name || ""}</div>
                    <div>Requests: <b>${pt?.y ?? 0}</b></div>
                    <div>Amount: <b>${amt}</b></div>
                  </div>`;
                },
              },
              plotOptions: {
                pie: {
                  center: ["50%", "50%"],
                  size: "74%",
                  showInLegend: true,
                  dataLabels: {
                    enabled: true,
                    distance: 10,
                    format: "{point.name}: {point.percentage:.0f}%",
                  },
                },
              },
              responsive: {
                rules: [
                  {
                    condition: { maxWidth: 440 },
                    chartOptions: {
                      legend: {
                        enabled: true,
                        layout: "horizontal",
                        align: "center",
                        verticalAlign: "bottom",
                      },
                      plotOptions: {
                        pie: {
                          size: "85%",
                          center: ["50%", "46%"],
                          showInLegend: true,
                          dataLabels: { enabled: false },
                        },
                      },
                      title: pieData.length > 0 ? {
                        y: -14,
                        style: {
                          fontSize: "14px",
                          fontWeight: "700",
                          color: isDark ? "#F8FAFC" : "#0F172A",
                        },
                      } : { text: undefined },
                      subtitle: pieData.length > 0 ? {
                        y: 4,
                        style: {
                          fontSize: "10px",
                          color: isDark ? "#94A3B8" : "#64748B",
                        },
                      } : { text: undefined },
                    },
                  },
                ],
              },
            }}
          />
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
            Approval Status
          </h3>
          <Chart
            type="column"
            categories={statusCategories}
            series={statusSeries}
            height={290}
            showLegend={false}
            showDataLabels={true}
            options={{
              tooltip: { pointFormat: "<b>{point.y}</b> requests" },
              plotOptions: {
                column: { borderRadius: 4, colorByPoint: false },
              },
            }}
          />
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
            Monthly Trend
          </h3>
          <Chart
            type="areaspline"
            categories={monthCategories}
            series={monthSeries}
            height={290}
            showLegend={false}
            valuePrefix="₹"
            options={{
              yAxis: {
                labels: {
                  formatter: function () {
                    return "₹" + Number(this.value || 0) / 1000 + "k";
                  },
                },
              },
            }}
          />
        </div>
      </div>

      {/* Bottom Row: Branch Wise Amount Chart + Top Outstanding Employees */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
            Branch Wise Amount
          </h3>
          <Chart
            type="bar"
            categories={branchCategories}
            series={branchSeries}
            height={320}
            showLegend={true}
            legendPosition="top"
            valuePrefix="₹"
          />
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
            Top Outstanding Employees
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase text-[11px]">
                  <th className="py-2.5">Employee</th>
                  <th className="py-2.5">Branch</th>
                  <th className="py-2.5 text-right">Outstanding</th>
                </tr>
              </thead>
              <tbody>
                {topOutstanding.length === 0 && (
                  <tr>
                    <td
                      colSpan={3}
                      className="text-center py-8 text-slate-400 italic"
                    >
                      No data
                    </td>
                  </tr>
                )}
                {topOutstanding.map((emp: any, idx: number) => (
                  <tr
                    key={idx}
                    className="border-b border-slate-100 dark:border-slate-800/80 last:border-b-0"
                  >
                    <td className="py-3 pr-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs font-bold shrink-0">
                          {getInitials(emp.EmpName)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 dark:text-white truncate">
                            {emp.EmpName}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {emp.EmpCode}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {emp.branch}
                    </td>
                    <td className="py-3 text-right font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap">
                      {formatCurrency(emp.outstanding)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <HashloaderComponent isLoading={isClicked} />
    </div>
  );
}

