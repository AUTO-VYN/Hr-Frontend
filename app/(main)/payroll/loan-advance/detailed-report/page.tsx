"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { ArrowLeft, X } from "lucide-react";
import {
  LuBanknote,
  LuClock,
  LuClipboardCheck,
  LuCircleX,
} from "react-icons/lu";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useToast } from "@/app/hooks/useToast";
import Toast from "@/components/ui/Toast";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import { StatCard } from "@/components/Templates/card";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function getCurrentDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getMonthStartDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}

function formatDate(date: any) {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

function formatCurrency(value: any) {
  if (value == null || value === "") return "";
  return Number(value).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  });
}

const DetailRow = ({ label, value }: { label: string; value: any }) =>
  value != null && value !== "" ? (
    <div className="flex gap-2 text-sm py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-b-0">
      <span className="w-36 sm:w-40 font-medium text-slate-500 dark:text-slate-400 shrink-0">
        {label}
      </span>
      <span className="text-slate-800 dark:text-slate-200 break-words flex-1">
        {value}
      </span>
    </div>
  ) : null;

export default function DetailedReportPage() {
  const user = useCurrentUser();
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();

  const todayDate = useMemo(() => getCurrentDate(), []);
  const monthStartDate = useMemo(() => getMonthStartDate(), []);

  const [dates, setDates] = useState({
    DATE_FROM: monthStartDate,
    DATE_TO: todayDate,
  });

  const [tabledata, setTabledata] = useState<any[]>([]);
  const [filtereddata, setFiltereddata] = useState<any[]>([]);
  const [loader, setLoader] = useState(false);
  const [activeCardFilter, setActiveCardFilter] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);

  const [pendingCount, setPendingCount] = useState(0);
  const [approvedCount, setApprovedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);

  useEffect(() => {
    setPendingCount(tabledata.filter((i) => i.FINAL_APPRV === null).length);
    setApprovedCount(tabledata.filter((i) => i.FINAL_APPRV === 1).length);
    setRejectedCount(tabledata.filter((i) => i.FINAL_APPRV === 0).length);
    setFiltereddata(tabledata);
  }, [tabledata]);

  const handleCardClick = (filterType: string | null) => {
    setActiveCardFilter(filterType);
    switch (filterType) {
      case "PENDING":
        setFiltereddata(tabledata.filter((i) => i.FINAL_APPRV === null));
        break;
      case "APPROVED":
        setFiltereddata(tabledata.filter((i) => i.FINAL_APPRV === 1));
        break;
      case "REJECTED":
        setFiltereddata(tabledata.filter((i) => i.FINAL_APPRV === 0));
        break;
      default:
        setFiltereddata(tabledata);
    }
  };

  const showdatafortable = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;

    setLoader(true);
    setFiltereddata([]);
    setTabledata([]);
    setActiveCardFilter(null);

    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/advDeduction/getLoanAdvanceData`,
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

      setTabledata(result.data?.data || []);
    } catch (err: any) {
      console.error(err);
      toast({
        title: `Error fetching data: ${err?.message || "Unknown error"}`,
        variant: "destructive",
      });
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      showdatafortable();
    }
  }, [user?.Comp_Code]);

  const doubleclicked = (row: any) => {
    setSelectedRow(row);
    setIsDialogOpen(true);
  };

  // Exact 30 columns from old Detailed Report code
  const columns = useMemo(
    () => [
      {
        Header: "Sr No",
        accessor: "srno",
        Cell: ({ row }: any) => row.index + 1,
        width: 100,
      },
      { Header: "Emp Code", accessor: "OnBehalfEmpCode" },
      { Header: "Employee Name", accessor: "OnBehalfEmpName" },
      { Header: "Designation", accessor: "Designation" },
      { Header: "Department", accessor: "Department" },
      { Header: "Emp Location", accessor: "Emp_Location" },
      { Header: "On Behalf (Name)", accessor: "EMPCODE" },
      { Header: "On Behalf (code)", accessor: "emp_name" },
      { Header: "Mobile No.", accessor: "MobileNo" },
      {
        Header: "Request Date",
        accessor: "REQUEST_DATE",
        Cell: ({ value }: any) => formatDate(value),
      },
      { Header: "Type", accessor: "TRAN_TYPE" },
      { Header: "Reason", accessor: "Reason" },
      {
        Header: "Req Amount",
        accessor: "REQ_AMOUNT",
        Cell: ({ value }: any) => formatCurrency(value),
      },
      {
        Header: "Sanc Amount",
        accessor: "SANC_AMOUNT",
        Cell: ({ value }: any) => formatCurrency(value),
      },
      {
        Header: "Received Amount",
        accessor: "received_amt",
        Cell: ({ value }: any) => formatCurrency(value),
      },
      {
        Header: "Outstanding",
        accessor: "outstanding",
        Cell: ({ value }: any) => formatCurrency(value),
      },
      { Header: "Tenure", accessor: "TENURE_MONTH" },
      {
        Header: "Repayment Start",
        accessor: "REPAYMENT_START_DATE",
        Cell: ({ value }: any) => formatDate(value),
      },
      {
        Header: "Final Status",
        accessor: "FINAL_APPRV",
        Cell: ({ value }: any) => (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-md font-semibold border whitespace-nowrap ${
              value == 1
                ? "bg-emerald-500/10 !text-emerald-700 dark:!text-emerald-400 border-emerald-500/20"
                : value == 0
                ? "bg-rose-500/10 !text-rose-700 dark:!text-rose-400 border-rose-500/20"
                : "bg-amber-500/10 !text-[#B45309] dark:!text-amber-400 border-amber-500/20"
            }`}
          >
            {value == 1 ? "APPROVED" : value == 0 ? "REJECTED" : "PENDING"}
          </span>
        ),
      },
      { Header: "Appr 1", accessor: "appr_1_name" },
      { Header: "Appr 1 Remark", accessor: "appr_1_remark" },
      {
        Header: "Appr 1 Date",
        accessor: "APPR_1_DATE",
        Cell: ({ value }: any) => formatDate(value),
      },
      { Header: "Appr 2", accessor: "appr_2_name" },
      { Header: "Appr 2 Remark", accessor: "appr_2_remark" },
      {
        Header: "Appr 2 Date",
        accessor: "APPR_2_DATE",
        Cell: ({ value }: any) => formatDate(value),
      },
      { Header: "Appr 3", accessor: "appr_3_name" },
      { Header: "Appr 3 Remark", accessor: "appr_3_remark" },
      {
        Header: "Appr 3 Date",
        accessor: "APPR_3_DATE",
        Cell: ({ value }: any) => formatDate(value),
      },
      { Header: "Account Remark", accessor: "account_remark" },
      { Header: "Location", accessor: "location_name" },
    ],
    []
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-3xl font-medium tracking-tight text-slate-900 dark:text-white">
            Detailed report
          </h1>
          <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
            Full audit trail of each request — who raised it, on whose behalf, and every approval step.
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
              handleInputChange={(name, value) =>
                setDates((prev) => ({ ...prev, [name]: value }))
              }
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
              handleInputChange={(name, value) =>
                setDates((prev) => ({ ...prev, [name]: value }))
              }
              className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <AButton
              type="button"
              variant="primary"
              onClick={showdatafortable}
              className="w-full sm:w-auto !h-11 sm:!h-12 !px-6 !text-sm sm:!text-md !rounded-lg !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
            >
              Show
            </AButton>
            
          </div>
        </div>
      </div>

      {/* 4 Clickable Summary KPI Cards using StatCard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Total requests"
          count={tabledata.length}
          variant="indigo"
          isActive={activeCardFilter === null}
          onClick={() => handleCardClick(null)}
          icon={<LuBanknote className="w-4 h-4" />}
          inactiveClassName="border-slate-200/90 dark:border-slate-800 hover:border-[#6366f1]"
          className="!bg-white dark:!bg-slate-900"
        />

        <StatCard
          title="Pending"
          count={pendingCount}
          variant="amber"
          isActive={activeCardFilter === "PENDING"}
          onClick={() => handleCardClick("PENDING")}
          icon={<LuClock className="w-4 h-4" />}
          inactiveClassName="border-slate-200/90 dark:border-slate-800 hover:border-[#f59e0b]"
          className="!bg-white dark:!bg-slate-900"
        />

        <StatCard
          title="Approved"
          count={approvedCount}
          variant="emerald"
          isActive={activeCardFilter === "APPROVED"}
          onClick={() => handleCardClick("APPROVED")}
          icon={<LuClipboardCheck className="w-4 h-4" />}
          inactiveClassName="border-slate-200/90 dark:border-slate-800 hover:border-[#10b981]"
          className="!bg-white dark:!bg-slate-900"
        />

        <StatCard
          title="Rejected"
          count={rejectedCount}
          variant="rose"
          isActive={activeCardFilter === "REJECTED"}
          onClick={() => handleCardClick("REJECTED")}
          icon={<LuCircleX className="w-4 h-4" />}
          inactiveClassName="border-slate-200/90 dark:border-slate-800 hover:border-[#f43f5e]"
          className="!bg-white dark:!bg-slate-900"
        />
      </div>

      {/* Table Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
            {filtereddata.length} request{filtereddata.length === 1 ? "" : "s"}
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            Double-click any row to view full audit trail
          </span>
        </div>

        <ServiceTablePagination
          columns={columns}
          data={filtereddata}
          check={false}
          onRowDoubleClick={doubleclicked}
          showTopSearch={true}
          searchPlaceholder="Search name, code, reason..."
          showExcelExport={true}
          showColumnFilters={true}
          resetFilters={true}
          showPageSizeInFooter={true}
          height="420px"
          containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-4 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-4 [&_td]:!text-[13px] [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
        />
      </div>

      {/* Row Double-Click Detail Dialog */}
      {selectedRow && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-0 rounded-2xl border border-slate-200 dark:border-slate-800 !shadow-none">
            <div className="sticky top-0 z-10 bg-indigo-700 rounded-t-2xl px-6 py-4 flex items-start justify-between gap-4">
              <DialogHeader className="space-y-1">
                <DialogTitle className="text-xl font-bold flex flex-wrap items-center gap-2 text-white">
                  <LuBanknote className="text-emerald-300 shrink-0" size={24} />
                  <span>Loan &amp; Advance Detail</span>
                </DialogTitle>
                <p className="text-white/80 text-xs sm:text-sm">
                  Complete loan application details and approval status
                </p>
              </DialogHeader>

              <button
                type="button"
                onClick={() => setIsDialogOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 sm:px-6 py-5 space-y-5">
              {/* Summary Cards Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4">
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400 uppercase tracking-wide">
                    Requested Amount
                  </p>
                  <p className="text-2xl font-bold text-rose-700 dark:text-rose-300 mt-1">
                    {formatCurrency(selectedRow.REQ_AMOUNT)}
                  </p>
                </div>
                <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4">
                  <p className="text-xs font-medium text-indigo-700 dark:text-indigo-400 uppercase tracking-wide">
                    Sanctioned Amount
                  </p>
                  <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-300 mt-1">
                    {formatCurrency(selectedRow.SANC_AMOUNT)}
                  </p>
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
                    Outstanding
                  </p>
                  <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                    {formatCurrency(selectedRow.outstanding)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Left Column */}
                <div className="space-y-5">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    <div className="bg-slate-50 dark:bg-slate-800/50 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        <span className="w-1 h-4 bg-indigo-600 rounded-full" />
                        Employee Information
                      </h3>
                    </div>
                    <div className="p-4">
                      <DetailRow label="Employee Code" value={selectedRow.EMPCODE} />
                      <DetailRow label="Employee Name" value={selectedRow.emp_name} />
                      <DetailRow label="Designation" value={selectedRow.Designation} />
                      <DetailRow label="Branch / Location" value={selectedRow.Emp_Location} />
                      <DetailRow label="Mobile No." value={selectedRow.MobileNo} />
                      <DetailRow label="On Behalf Of" value={selectedRow.OnBehalfEmpCode || "-"} />
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    <div className="bg-slate-50 dark:bg-slate-800/50 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        <span className="w-1 h-4 bg-emerald-600 rounded-full" />
                        Loan Details
                      </h3>
                    </div>
                    <div className="p-4">
                      <DetailRow label="Transaction Type" value={selectedRow.TRAN_TYPE} />
                      <DetailRow label="Reason" value={selectedRow.Reason || "-"} />
                      <DetailRow label="Request Date" value={formatDate(selectedRow.REQUEST_DATE)} />
                      <DetailRow
                        label="Tenure"
                        value={
                          selectedRow.TENURE_MONTH
                            ? `${selectedRow.TENURE_MONTH} months`
                            : "-"
                        }
                      />
                      <DetailRow
                        label="Repayment Start"
                        value={formatDate(selectedRow.REPAYMENT_START_DATE) || "-"}
                      />
                      <DetailRow
                        label="Total Received"
                        value={formatCurrency(selectedRow.TOTAL_RECIEVED)}
                      />
                    </div>
                  </div>
                </div>

                {/* Right Column: Approval Chain */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
                  <div className="bg-slate-50 dark:bg-slate-800/50 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-2">
                      <span className="w-1 h-4 bg-amber-500 rounded-full" />
                      Approval Chain
                    </h3>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      {[1, 2, 3].map((n) => {
                        const approverName = selectedRow[`appr_${n}_name`];
                        if (!approverName || approverName.trim() === "") return null;

                        const status = selectedRow[`APPR_${n}_STATUS`];
                        const statusConfig =
                          status === 1
                            ? {
                                label: "APPROVED",
                                dot: "bg-emerald-500",
                                badge:
                                  "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
                                icon: "✓",
                              }
                            : status === 0
                            ? {
                                label: "REJECTED",
                                dot: "bg-rose-500",
                                badge:
                                  "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20",
                                icon: "✗",
                              }
                            : {
                                label: "PENDING",
                                dot: "bg-amber-500",
                                badge:
                                  "bg-amber-500/10 text-[#B45309] dark:text-amber-400 border-amber-500/20",
                                icon: "⏳",
                              };

                        return (
                          <div
                            key={n}
                            className="relative pl-6 pb-4 border-l-2 border-slate-200 dark:border-slate-700 last:pb-0"
                          >
                            <div
                              className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full ${statusConfig.dot} border-2 border-white dark:border-slate-900 shadow-xs`}
                            />
                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 ml-2 border border-slate-200 dark:border-slate-700">
                              <div className="flex flex-wrap justify-between items-center gap-2 mb-1.5">
                                <p className="text-xs font-bold uppercase text-slate-500">
                                  Approver {n}
                                </p>
                                <span
                                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold border whitespace-nowrap ${statusConfig.badge}`}
                                >
                                  {statusConfig.icon} {statusConfig.label}
                                </span>
                              </div>
                              <p className="text-sm font-medium text-slate-800 dark:text-slate-200 break-words">
                                {approverName}
                              </p>
                              {selectedRow[`appr_${n}_remark`] && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 break-words mt-1">
                                  Remark: {selectedRow[`appr_${n}_remark`]}
                                </p>
                              )}
                              {selectedRow[`APPR_${n}_DATE`] && (
                                <p className="text-xs text-slate-400 mt-1">
                                  Date: {formatDate(selectedRow[`APPR_${n}_DATE`])}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {(!selectedRow.appr_1_name || selectedRow.appr_1_name.trim() === "") &&
                        (!selectedRow.appr_2_name || selectedRow.appr_2_name.trim() === "") &&
                        (!selectedRow.appr_3_name || selectedRow.appr_3_name.trim() === "") && (
                          <div className="text-center py-6 text-sm text-slate-400 italic">
                            No approvers assigned
                          </div>
                        )}
                    </div>

                    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                          Final Decision
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${
                            selectedRow.FINAL_APPRV === 1
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                              : selectedRow.FINAL_APPRV === 0
                              ? "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20"
                              : "bg-amber-500/10 text-[#B45309] dark:text-amber-400 border-amber-500/20"
                          }`}
                        >
                          {selectedRow.FINAL_APPRV === 1
                            ? "✓ APPROVED"
                            : selectedRow.FINAL_APPRV === 0
                            ? "✗ REJECTED"
                            : "⏳ PENDING"}
                        </span>
                      </div>
                      <DetailRow label="Account Remark" value={selectedRow.account_remark} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <HashloaderComponent isLoading={loader} />
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={hideToast}
      />
    </div>
  );
}
