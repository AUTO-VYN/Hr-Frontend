"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { ArrowLeft, RefreshCw } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useDateRange } from "@/app/hooks/use-date-range";
import { useToast } from "@/app/hooks/useToast";
import Toast from "@/components/ui/Toast";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function getCurrentDate(monthsBack = 0) {
  const today = new Date();
  today.setMonth(today.getMonth() - monthsBack);
  const year = today.getFullYear();
  const monthNum = today.getMonth() + 1;
  const dayNum = today.getDate();
  const month = monthNum < 10 ? `0${monthNum}` : `${monthNum}`;
  const day = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;
  return `${year}-${month}-${day}`;
}

const formatDate = (dateString: any) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const formatAmount = (value: any) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value || 0);

export default function EmployeeWiseLoanAdvanceViewPage() {
  const user = useCurrentUser();
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();
  const globalDateRange = useDateRange();

  const todayOneMonthBackDate = useMemo(() => getCurrentDate(-1), []);
  const currentDate = useMemo(() => getCurrentDate(), []);

  const [tabledata, setTabledata] = useState<any[]>([]);
  const [MobileData, setMobileData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen1, setIsDialogOpen1] = useState(false);
  const [dates, setDates] = useState({
    DATE_FROM: globalDateRange?.dateFrom || globalDateRange?.DATE_FROM || currentDate,
    DATE_TO: globalDateRange?.dateTo || globalDateRange?.DATE_TO || todayOneMonthBackDate,
    dse: "",
    status: "",
    Enq_Src: "",
  });

  const handleDateChange = (name: string, value: any) => {
    setDates((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const HistoryData = async (UTD: any) => {
    const activeUser = userRef.current || user;
    try {
      setIsLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/advDeduction/LoanDataDtlView`,
        {
          UTD,
          Loc_code: activeUser?.branch,
        },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );

      setMobileData(response?.data || []);
      setIsDialogOpen1(true);
    } catch (error: any) {
      console.error("Error fetching customer details:", error);
      toast({
        title: error?.response?.data?.message || "Failed to fetch history",
        variant: "destructive",
      });
      setIsDialogOpen1(false);
    } finally {
      setIsLoading(false);
    }
  };

  const UpdateLoanReceived = async () => {
    const activeUser = userRef.current || user;
    const confirmed = await Swal.fire({
      icon: "warning",
      title: "Are you sure?",
      text: "This action is irreversible and cannot be undone. Do you want to Update?",
      confirmButtonText: "OK",
      cancelButtonText: "Cancel",
      showCancelButton: true,
    });

    if (confirmed.isConfirmed) {
      try {
        setIsLoading(true);
        await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/advDeduction/UpdateLoanReceived`,
          {},
          {
            headers: {
              compcode: activeUser?.Comp_Code,
              name: activeUser?.name,
            },
          }
        );

        toast({
          title: "Updated Sucessfully",
          variant: "default",
        });
      } catch (error: any) {
        console.error("Error fetching customer details:", error);
        toast({
          title: error?.response?.data?.message || "Error in Updating",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const LoanDataView = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;

    setIsLoading(true);
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/AdvDeduction/LoanDataView`,
        {
          Loc_code: activeUser?.branch,
          dateFrom: dates?.DATE_FROM,
          dateto: dates?.DATE_TO,
        },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setTabledata(result?.data || []);
    } catch (error) {
      console.error("Error", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      LoanDataView();
    }
  }, [user?.Comp_Code]);

  // Exact 17 columns from old Employee Wise Loan & Advance View code
  const columns = useMemo(
    () => [
      { Header: "SrNo", accessor: "UTD", width: 20, align: "left" },
      {
        Header: "EmpCode",
        accessor: "OnBehalfEmpCode",
        width: 20,
        align: "left",
      },
      {
        Header: "Employee Name",
        accessor: "OnBehalfEmpCodeName",
        width: 20,
        align: "left",
      },
      {
        Header: "Designation",
        accessor: "Designation",
        width: 20,
        align: "left",
      },
      {
        Header: "Department",
        accessor: "Department",
        width: 20,
        align: "left",
      },
      {
        Header: "MobileNo",
        accessor: "MobileNo",
        width: 20,
        align: "left",
      },
      {
        Header: "Location",
        accessor: "Emp_Location",
        width: 20,
        align: "left",
      },
      {
        Header: "Transaction",
        accessor: "TRAN_TYPE",
        width: 10,
        align: "left",
      },
      {
        Header: "Request Date",
        accessor: "Request_Date",
        Cell: ({ value }: any) => (
          <span className="whitespace-nowrap">{formatDate(value)}</span>
        ),
        width: 20,
        align: "left",
      },
      {
        Header: "TENURE MONTH",
        accessor: "TENURE_MONTH",
        width: 10,
        align: "left",
      },
      {
        Header: "Repayment  start date",
        accessor: "REPAYMENT_START_DATE",
        Cell: ({ value }: any) => (
          <span className="whitespace-nowrap">{formatDate(value)}</span>
        ),
        width: 10,
        align: "left",
      },
      {
        Header: "Reason",
        accessor: "Reason",
        width: 10,
        align: "left",
      },
      {
        Header: "LOAN AMOUNT",
        accessor: "SANC_AMOUNT",
        width: 10,
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-900 dark:text-white whitespace-nowrap">
            {formatAmount(value)}
          </span>
        ),
        align: "left",
      },
      {
        Header: "Received Amount",
        accessor: "received_amt",
        width: 10,
        Cell: ({ value }: any) => (
          <span className="font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
            {formatAmount(value)}
          </span>
        ),
        align: "left",
      },
      {
        Header: "Outstanding",
        accessor: "outstanding",
        width: 10,
        Cell: ({ value }: any) => (
          <span className="font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
            {formatAmount(value)}
          </span>
        ),
        align: "left",
      },
      {
        Header: "Approval Status",
        accessor: "approval_status",
        Cell: ({ value }: any) => {
          const statusStr = String(value || "Pending");
          const lower = statusStr.toLowerCase();
          const isApproved = lower.includes("approv");
          const isRejected = lower.includes("reject") || lower.includes("canc");

          return (
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-md font-semibold border whitespace-nowrap ${
                isApproved
                  ? "bg-emerald-500/10 !text-emerald-700 dark:!text-emerald-400 border-emerald-500/20"
                  : isRejected
                  ? "bg-rose-500/10 !text-rose-700 dark:!text-rose-400 border-rose-500/20"
                  : "bg-amber-500/10 !text-[#B45309] dark:!text-amber-400 border-amber-500/20"
              }`}
            >
              {statusStr}
            </span>
          );
        },
        width: 10,
        align: "left",
      },
      {
        Header: "Details",
        accessor: "uploadDoc",
        Cell: ({ row }: any) => (
          <AButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => HistoryData(row.original.UTD)}
            className="!h-10 !px-4 !text-md !rounded-lg border-indigo-200 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 font-semibold cursor-pointer"
          >
            History
          </AButton>
        ),
      },
    ],
    []
  );

  // Exact 4 modal columns from old code
  const columns1 = useMemo(
    () => [
      { Header: "Ins No.", accessor: "INO" },
      {
        Header: "Installment Date",
        accessor: "INST_DATE",
        Cell: ({ value }: any) => (
          <span className="whitespace-nowrap">{formatDate(value)}</span>
        ),
      },
      {
        Header: "Installment Amount",
        accessor: "INST_AMT",
        Cell: ({ value }: any) => (
          <span className="font-semibold">{formatAmount(value)}</span>
        ),
      },
      {
        Header: "Payment Received",
        accessor: "PYMT_RECVD",
        Cell: ({ value }: any) => (
          <span className="font-medium text-emerald-600 dark:text-emerald-400">
            {formatAmount(value)}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Employee wise loan & advance view
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Track sanctioned amounts, received payments, outstanding balances, and installment-wise history.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto shrink-0 self-start lg:self-auto">
          <AButton
            type="button"
            variant="primary"
            size="sm"
            onClick={UpdateLoanReceived}
            className="w-full sm:w-auto !h-10 sm:!h-11 !px-4 !text-sm !rounded-lg justify-center !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
          >
            {/* <RefreshCw className="w-3.5 h-3.5 mr-1.5 shrink-0" /> */}
            <span className="whitespace-nowrap">Update</span>
          </AButton>

          <AButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.history.back()}
            className="w-full sm:w-auto !h-10 sm:!h-11 !px-3.5 !text-sm !rounded-lg justify-center cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5 shrink-0" />
            <span className="whitespace-nowrap">Back</span>
          </AButton>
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
              onClick={LoanDataView}
              className="w-full sm:w-auto !h-11 sm:!h-12 !px-6 !text-sm sm:!text-md !rounded-lg !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
            >
              Show
            </AButton>
            <span className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
              Showing {formatDate(dates.DATE_FROM)} to {formatDate(dates.DATE_TO)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
            Total Rows : {tabledata.length}
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            Click History on any row to view installment details
          </span>
        </div>

        <ServiceTablePagination
          columns={columns}
          data={tabledata}
          check={false}
          showTopSearch={true}
          searchPlaceholder="Search name, code, reason..."
          showExcelExport={true}
          showColumnFilters={false}
          height="400px"
          containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-4 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-4 [&_td]:!text-[13px] [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
        />
      </div>

      {/* History Detail Dialog */}
      <Dialog open={isDialogOpen1} onOpenChange={setIsDialogOpen1}>
        <DialogContent className="w-full max-w-4xl p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-slate-900 dark:text-white">
              Detail Data View
            </DialogTitle>
            <hr className="border-slate-200 dark:border-slate-800 my-2" />
            <DialogDescription asChild>
              <div className="pt-2 space-y-3">
                <div className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                  Total Rows : {MobileData.length}
                </div>
                <ServiceTablePagination
                  columns={columns1}
                  data={MobileData}
                  check={false}
                  showTopSearch={true}
                  showExcelExport={true}
                  showColumnFilters={false}
                  height="380px"
                  containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-4 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-4 [&_td]:!text-[13px] [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
                />
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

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
