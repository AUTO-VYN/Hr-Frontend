"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { ArrowLeft } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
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

type instdate = {
  UTD: number | null;
  INST_DATE: string | null;
};

type LoanDetails = {
  UTD: number | null;
  EMPCODE: string | null;
  SRNO: number | null;
  REQUEST_DATE: string | null;
  TRAN_TYPE: string | null;
  REQ_AMOUNT: number | 0 | null;
  SANC_AMOUNT: number | null;
  TENURE_MONTH: number | null;
  REPAYMENT_START_DATE: string | null;
  PENDING_BAL: number | null;
  TOTAL_RECIEVED: number | null;
  APPR_1_CODE: string | null;
  APPR_1_DATE: string | null;
  APPR_2_CODE: string | null;
  APPR_2_DATE: string | null;
  APPR_3_CODE: string | null;
  APPR_3_DATE: string | null;
  APPR_1_STATUS: number | null;
  APPR_2_STATUS: number | null;
  APPR_3_STATUS: number | null;
  FINAL_APPRV: number | null;
  REPAYMENT_DONE: number | null;
  CREATED_BY: string | null;
  LOC_CODE: number | null;
  EmpMst: {
    EMPFIRSTNAME: string | null;
    EMPLASTNAME: string | null;
  } | null;
  EMPNAME: string | null;
  Godw_Name: string | null;
  OnBehalfEmpCode?: string | null;
  OnBehalfEmpCodeName?: string | null;
  BranchName?: string | null;
  Reason?: string | null;
  account_remark?: string | null;
};

const EMPTY_LOAN_DATA: LoanDetails = {
  UTD: null,
  EMPCODE: null,
  SRNO: null,
  REQUEST_DATE: null,
  TRAN_TYPE: null,
  REQ_AMOUNT: 0,
  SANC_AMOUNT: null,
  TENURE_MONTH: null,
  REPAYMENT_START_DATE: null,
  PENDING_BAL: null,
  TOTAL_RECIEVED: null,
  APPR_1_CODE: null,
  APPR_1_DATE: null,
  APPR_2_CODE: null,
  APPR_2_DATE: null,
  APPR_3_CODE: null,
  APPR_3_DATE: null,
  APPR_1_STATUS: null,
  APPR_2_STATUS: null,
  APPR_3_STATUS: null,
  FINAL_APPRV: null,
  REPAYMENT_DONE: null,
  CREATED_BY: null,
  LOC_CODE: null,
  EmpMst: {
    EMPFIRSTNAME: null,
    EMPLASTNAME: null,
  },
  EMPNAME: null,
  Godw_Name: null,
};

const formatDate = (date: any) => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

export default function AccountsViewPage() {
  const user = useCurrentUser();
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();

  const [tabledata, setTabledata] = useState<any[]>([]);
  const [modeltable, setModeltable] = useState<any[]>([]);
  const [_INST_DATE, setInstDate] = useState<instdate>({
    UTD: null,
    INST_DATE: null,
  });
  const [LoanData, setLoandata] = useState<LoanDetails>(EMPTY_LOAN_DATA);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isClicked, setIsClicked] = useState(false);

  const [FROMDATE, setCirrentdate] = useState(
    new Date().toISOString().substring(0, 10)
  );
  const [TODATE, setOneMonthAgo] = useState(
    new Date(new Date().setMonth(new Date().getMonth() - 1))
      .toISOString()
      .substring(0, 10)
  );

  // Exact 20 columns from old Accounts View code
  const columns = useMemo(
    () => [
      { Header: "SrNo", accessor: "UTD", width: 20, align: "left" },
      {
        Header: "Request Date",
        accessor: "REQUEST_DATE",
        Cell: ({ value }: any) => (
          <span className="whitespace-nowrap">{formatDate(value)}</span>
        ),
        width: 20,
        align: "left",
      },
      {
        Header: "Requested Employee",
        accessor: "EmployeeName",
        width: 20,
        align: "left",
      },
      {
        Header: "Employee",
        accessor: "OnBehalfEmpCodeName",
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
        Header: "Designation",
        accessor: "Designation",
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
        Header: "Requested Amt",
        accessor: "REQ_AMOUNT",
        width: 10,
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
        Header: "Branch Name",
        accessor: "BranchName",
        width: 10,
        align: "left",
      },
      {
        Header: "APPROVED AMOUNT",
        accessor: "SANC_AMOUNT",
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
        Header: "Approver 1 Name",
        accessor: "Approver1",
        width: 10,
        align: "left",
      },
      {
        Header: "Approver 1 Remark",
        accessor: "appr_1_remark",
        width: 10,
        align: "left",
      },
      {
        Header: "Approver 2 Name",
        accessor: "Approver2",
        width: 10,
        align: "left",
      },
      {
        Header: "Approver 2 Remark",
        accessor: "appr_2_remark",
        width: 10,
        align: "left",
      },
      {
        Header: "Approver 3 Remark",
        accessor: "appr_3_remark",
        width: 10,
        align: "left",
      },
      {
        Header: "Approver 3 Name",
        accessor: "Approver3",
        width: 10,
        align: "left",
      },
    ],
    []
  );

  // Exact 3 modal columns from old Accounts View code
  const modelcolumns = useMemo(
    () => [
      { Header: "Sr No", accessor: "INO", width: 20, align: "center" },
      {
        Header: "installment Date",
        accessor: "INST_DATE",
        width: 20,
        align: "center",
      },
      {
        Header: "installment Amount",
        accessor: "INST_AMT",
        width: 10,
        align: "center",
      },
    ],
    []
  );

  const fetchData = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;

    setLoandata({ ...EMPTY_LOAN_DATA, REQ_AMOUNT: null });
    try {
      setIsClicked(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/AdvDeduction/LoanAccountviewdata`,
        {
          dateFrom: TODATE,
          dateto: FROMDATE,
          loc_code: activeUser?.multi,
          user_code: activeUser?.id,
        },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setTabledata(response?.data || []);
    } catch (err) {
      console.log(err);
    } finally {
      setIsClicked(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      fetchData();
    }
  }, [user?.Comp_Code]);

  const fetchfulldate = async (UTD: any) => {
    const activeUser = userRef.current || user;
    setModeltable([]);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/AdvDeduction/findadvancedtldata`,
        {
          UTD: UTD,
        },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setModeltable(response?.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  const handleTableClick = async (row: LoanDetails) => {
    setLoandata(row);
    setIsDialogOpen(true);
    await fetchfulldate(row.UTD);
  };

  const handleModelTableClick = async (row: any) => {
    setInstDate({
      UTD: row.UTD,
      INST_DATE: row.INST_DATE,
    });
  };

  const handlecurrentdate = (_name: string, value: string) => {
    setCirrentdate(value);
  };

  const OneMonthagodate = (_name: string, value: string) => {
    setOneMonthAgo(value);
  };

  const handleInputChange = (name: string, value: string | number) => {
    setLoandata((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const updatedate = async () => {
    const activeUser = userRef.current || user;
    try {
      setIsClicked(true);
      await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/AdvDeduction/updateremarkofaccount`,
        {
          UTD: LoanData.UTD,
          Remark: LoanData.account_remark,
        },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      toast({
        title: "Successfully Updated",
        variant: "default",
      });
      setIsDialogOpen(false);
      setLoandata({ ...EMPTY_LOAN_DATA, REQ_AMOUNT: null });
      await fetchData();
    } catch (err) {
      console.log(err);
      setLoandata({ ...EMPTY_LOAN_DATA, REQ_AMOUNT: null });
      toast({
        title: "Error in Updating",
        variant: "destructive",
      });
    } finally {
      setIsClicked(false);
    }
  };

  const handleclick = async () => {
    setTabledata([]);
    await fetchData();
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (Same as Approver Grid: No sidebar, no breadcrumb navbar) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-3xl font-medium tracking-tight text-slate-900 dark:text-white">
            Accounts view
          </h1>
          <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
            View loan and advance requests across locations. Double-click any row to inspect installments and update account remark.
          </p>
        </div>

     
      </div>

      {/* Filter Card (Date from, Date to, Show Data) */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-end">
          <div className="lg:col-span-3">
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Date from
            </label>
            <Einput
              name="TODATE"
              type="date"
              value={TODATE}
              handleInputChange={OneMonthagodate}
              className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Date to
            </label>
            <Einput
              name="FROMDATE"
              type="date"
              value={FROMDATE}
              handleInputChange={handlecurrentdate}
              className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <AButton
              type="button"
              variant="primary"
              onClick={handleclick}
              className="w-full sm:w-auto !h-11 sm:!h-12 !px-6 !text-sm sm:!text-md !rounded-lg !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
            >
              Show Data
            </AButton>
            <span className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
              Showing {formatDate(TODATE)} to {formatDate(FROMDATE)}
            </span>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
            {tabledata.length} request{tabledata.length === 1 ? "" : "s"}
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            Double-click a row to view installments & update remark
          </span>
        </div>

        <ServiceTablePagination
          columns={columns}
          data={tabledata}
          check={false}
          onRowDoubleClick={handleTableClick}
          showTopSearch={true}
          searchPlaceholder="Search name, code, reason..."
          showExcelExport={true}
          showColumnFilters={false}
          height="400px"
          containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-4 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-4 [&_td]:!text-[13px] [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
        />
      </div>

      {/* Row Double-Click Dialog (Details + Remark Update + Installments Table) */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-full max-w-screen-xl p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-slate-900 dark:text-white">
              {LoanData.OnBehalfEmpCodeName}&apos;s Details
            </DialogTitle>
            <hr className="border-slate-200 dark:border-slate-800 my-2" />
            <DialogDescription asChild>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2">
                {/* Left: Details & Remark Update */}
                <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-4 space-y-4">
                  <div className="grid grid-cols-1 gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                    <div className="flex items-center">
                      <span className="w-1/3 font-medium text-slate-500">Transaction Id</span>
                      <span className="w-1/12 text-center">:</span>
                      <span className="w-2/3 font-semibold">{LoanData.UTD}</span>
                    </div>

                    <div className="flex items-center">
                      <span className="w-1/3 font-medium text-slate-500">Employee Code</span>
                      <span className="w-1/12 text-center">:</span>
                      <span className="w-2/3 font-semibold">{LoanData.OnBehalfEmpCode}</span>
                    </div>

                    <div className="flex items-center">
                      <span className="w-1/3 font-medium text-slate-500">EmployeeName</span>
                      <span className="w-1/12 text-center">:</span>
                      <span className="w-2/3 font-semibold">{LoanData.OnBehalfEmpCodeName}</span>
                    </div>

                    <div className="flex items-center">
                      <span className="w-1/3 font-medium text-slate-500">TRAN TYPE</span>
                      <span className="w-1/12 text-center">:</span>
                      <span className="w-2/3 font-semibold">{LoanData.TRAN_TYPE}</span>
                    </div>

                    <div className="flex items-center">
                      <span className="w-1/3 font-medium text-slate-500">Request Date</span>
                      <span className="w-1/12 text-center">:</span>
                      <span className="w-2/3">{LoanData.REQUEST_DATE}</span>
                    </div>

                    <div className="flex items-center">
                      <span className="w-1/3 font-medium text-slate-500">Requested Amount</span>
                      <span className="w-1/12 text-center">:</span>
                      <span className="w-2/3 font-semibold">{LoanData.REQ_AMOUNT}</span>
                    </div>

                    <div className="flex items-center">
                      <span className="w-1/3 font-medium text-slate-500">Tenure Month</span>
                      <span className="w-1/12 text-center">:</span>
                      <span className="w-2/3">{LoanData.TENURE_MONTH}</span>
                    </div>

                    <div className="flex items-center">
                      <span className="w-1/3 font-medium text-slate-500">Branch Name</span>
                      <span className="w-1/12 text-center">:</span>
                      <span className="w-2/3">{LoanData.BranchName}</span>
                    </div>

                    <div className="flex items-center">
                      <span className="w-1/3 font-medium text-slate-500">Approved Amount</span>
                      <span className="w-1/12 text-center">:</span>
                      <span className="w-2/3 font-semibold">{LoanData.SANC_AMOUNT}</span>
                    </div>

                    <div className="flex items-center">
                      <span className="w-1/3 font-medium text-slate-500">Reason</span>
                      <span className="w-1/12 text-center">:</span>
                      <span className="w-2/3">{LoanData.Reason}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Enter Remark
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                      <div className="flex-1 min-w-0">
                        <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1 block">
                          Remark
                        </label>
                        <Einput
                          name="account_remark"
                          type="text"
                          placeholder="Enter account remark"
                          value={LoanData.account_remark || ""}
                          handleInputChange={handleInputChange}
                          className="!h-10 !rounded-lg !border-slate-200 dark:!border-slate-700 !text-sm"
                        />
                      </div>

                      <AButton
                        type="button"
                        variant="primary"
                        onClick={updatedate}
                        className="w-full sm:w-auto !h-10 !px-5 !text-sm !rounded-lg !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer shrink-0"
                      >
                        Update Remark
                      </AButton>
                    </div>
                  </div>
                </div>

                {/* Right: Installment Schedule Table */}
                <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    Installment Schedule
                  </div>
                  <ServiceTablePagination
                    columns={modelcolumns}
                    data={modeltable}
                    check={false}
                    onRowDoubleClick={handleModelTableClick}
                    showTopSearch={true}
                    showExcelExport={true}
                    showColumnFilters={false}
                    showPageSizeInFooter={false}
                    size="small"
                    containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-2 [&_th]:!px-3 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_td]:!py-2 [&_td]:!px-3 [&_td]:!text-xs [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
                  />
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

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
