"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { ArrowLeft } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useToast } from "@/app/hooks/useToast";
import  Toast  from "@/components/ui/Toast";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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
};

const EMPTY_LOAN_DATA: LoanDetails = {
  UTD: null,
  EMPCODE: null,
  SRNO: null,
  REQUEST_DATE: null,
  TRAN_TYPE: null,
  REQ_AMOUNT: null,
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

export default function ApproverGridPage() {
  const user = useCurrentUser();
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();

  const [tabledata, setTabledata] = useState<any[]>([]);
  const [filtereddata, setFiltereddata] = useState<any[]>([]);
  const [FROMDATE, setCirrentdate] = useState(
    new Date().toISOString().substring(0, 10)
  );
  const [TODATE, setOneMonthAgo] = useState(
    new Date(new Date().setMonth(new Date().getMonth() - 1))
      .toISOString()
      .substring(0, 10)
  );
  const [status, setStatus] = useState<string>("2");
  const [check, setCheck] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedrowdata, setsellectedrowdata] = useState<any[]>([]);
  const [remark, setRemark] = useState<string | null>(null);
  const [isClicked, setIsClicked] = useState(false);
  const [LoanData, setLoandata] = useState<LoanDetails>(EMPTY_LOAN_DATA);
  const [TENURE_MONTH, setTENURE_MONTH] = useState<number | "">("");
  const [SANCAMOUNT, setSANCAmount] = useState<{
    UTD: number | null;
    SANC_AMOUNT: number | "" | null;
  }>({
    UTD: null,
    SANC_AMOUNT: null,
  });

  const options = useMemo(
    () => [
      { label: "Pending", value: "2" },
      { label: "Approve", value: "1" },
      { label: "Reject", value: "0" },
    ],
    []
  );

  function filterByStatus(data: any[], statusVal: any) {
    return (data || []).filter((item) => item.status_khud_ka == statusVal);
  }

  const fetchData = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    try {
      setIsClicked(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/AdvDeduction/viewapproal1dataforLoan`,
        {
          username: activeUser?.name,
          status: status,
          Appr_Code: activeUser?.EMPCODE,
          DateFrom: FROMDATE,
          DateTo: TODATE,
        },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );

      const resultList = response?.data?.result || [];
      setTabledata(resultList);
      const newstatus = String(status) === "2" ? null : status;
      setFiltereddata(filterByStatus(resultList, newstatus));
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
  }, [status, user?.Comp_Code]);

  const formatDate = (date: any) => {
    if (!date) return "";
    const d = new Date(date);
    if (isNaN(d.getTime())) return "";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Exact 21 columns from old code
  const columns = useMemo(() => {
    const renderApproverStatus = (approverName: any, approverStatus: any) => {
      if (!approverName) {
        return <span className="text-slate-400">—</span>;
      }
      if (approverStatus == 1) {
        return (
          <span className="font-semibold !text-emerald-600 dark:!text-emerald-400 whitespace-nowrap">
            Approved
          </span>
        );
      }
      if (approverStatus == 0) {
        return (
          <span className="font-semibold !text-rose-600 dark:!text-rose-400 whitespace-nowrap">
            Rejected
          </span>
        );
      }
      return (
        <span className="font-semibold !text-[#B45309] dark:!text-amber-400 whitespace-nowrap">
          Pending
        </span>
      );
    };

    return [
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
        Header: "Closing",
        accessor: "Closing",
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
        Header: "Approver 1",
        accessor: "apr1_name",
        Cell: ({ row }: any) =>
          renderApproverStatus(row.original.apr1_name, row.original.APPR_1_STATUS),
      },
      {
        Header: "Approver 1 Remark",
        accessor: "appr_1_remark",
      },
      {
        Header: "Approver 2",
        accessor: "apr2_name",
        Cell: ({ row }: any) =>
          renderApproverStatus(row.original.apr2_name, row.original.APPR_2_STATUS),
      },
      {
        Header: "Approver 2 Remark",
        accessor: "appr_2_remark",
      },
      {
        Header: "Approver 3",
        accessor: "apr3_name",
        Cell: ({ row }: any) =>
          renderApproverStatus(row.original.apr3_name, row.original.APPR_3_STATUS),
      },
      {
        Header: "Approver 3 Remark",
        accessor: "appr_3_remark",
      },
    ];
  }, []);

  const handlecurrentdate = (_name: string, value: string) => {
    setCirrentdate(value);
  };

  const OneMonthagodate = (_name: string, value: string) => {
    setOneMonthAgo(value);
  };

  const handleclick = async () => {
    setTabledata([]);
    await fetchData();
  };

  const handleRowDoubleClick = (rowData: LoanDetails) => {
    setIsDialogOpen(true);
    setLoandata(rowData);
    setSANCAmount((prevData) => ({
      ...prevData,
      SANC_AMOUNT: rowData.REQ_AMOUNT !== null ? rowData.REQ_AMOUNT : 0,
      UTD: rowData.UTD,
    }));
    setTENURE_MONTH(rowData.TENURE_MONTH ?? "");
  };

  const handleapprove = async () => {
    const activeUser = userRef.current || user;
    const confirmed = await Swal.fire({
      icon: "warning",
      title: "Are you sure?",
      text: "This action is irreversible and cannot be undone. Do you want to proceed?",
      confirmButtonText: "OK",
      cancelButtonText: "Cancel",
      showCancelButton: true,
    });

    if (confirmed.isConfirmed) {
      const tran_id = selectedrowdata;

      try {
        setIsClicked(true);
        const result = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/AdvDeduction/approveby1Loan`,
          {
            tran_id: tran_id,
            Appr_Code: activeUser?.EMPCODE,
            Remark: remark,
          },
          {
            headers: {
              compcode: activeUser?.Comp_Code,
              name: activeUser?.name,
            },
          }
        );
        if (result?.data?.status === true || result?.status === 200) {
          Swal.fire({
            icon: "success",
            title: "Success",
            text: "Approve Successfully",
          });
        }
        await fetchData();
        setsellectedrowdata([]);
      } catch (err: any) {
        toast({
          title:
            err?.response?.data?.Message ||
            err?.response?.data?.message ||
            "Error in Approving",
          variant: "destructive",
        });
        setsellectedrowdata([]);
      } finally {
        setIsClicked(false);
      }

      setLoandata(EMPTY_LOAN_DATA);
      setSANCAmount({ UTD: null, SANC_AMOUNT: null });
      setTENURE_MONTH(0);
      setsellectedrowdata([]);
    }
  };

  const handlereject = async () => {
    const activeUser = userRef.current || user;
    const confirmed = await Swal.fire({
      icon: "warning",
      title: "Are you sure?",
      text: "This action is irreversible and cannot be undone. Do you want to proceed?",
      confirmButtonText: "OK",
      cancelButtonText: "Cancel",
      showCancelButton: true,
    });

    if (confirmed.isConfirmed) {
      const tran_id = selectedrowdata;
      try {
        setIsClicked(true);
        const result = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/AdvDeduction/rejectby1Loan`,
          {
            tran_id: tran_id,
            Appr_Code: activeUser?.EMPCODE,
            Remark: remark,
          },
          {
            headers: {
              compcode: activeUser?.Comp_Code,
              name: activeUser?.name,
            },
          }
        );
        if (result?.data?.status === true || result?.status === 200) {
          Swal.fire({
            icon: "success",
            title: "Success",
            text: "Rejected Successfully",
          });
        }
        setsellectedrowdata([]);
        setRemark(null);
        await fetchData();
        setLoandata(EMPTY_LOAN_DATA);
        setSANCAmount({ UTD: null, SANC_AMOUNT: null });
        setTENURE_MONTH(0);
        setsellectedrowdata([]);
      } catch (err: any) {
        console.log(err);
        toast({
          title:
            err?.response?.data?.Message ||
            err?.response?.data?.message ||
            "Error in Rejecting",
          variant: "destructive",
        });
        setRemark(null);
      } finally {
        setIsClicked(false);
      }
    }
  };

  const handleAmountUpdate = async () => {
    const activeUser = userRef.current || user;
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/AdvDeduction/Updateamountandmonth`,
        {
          UTD: SANCAMOUNT.UTD,
          amt: SANCAMOUNT.SANC_AMOUNT,
          tenure_month: TENURE_MONTH,
          user_code: activeUser?.id,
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
    } catch (err) {
      console.log(err);
      toast({
        title: "Error in Updating",
        variant: "destructive",
      });
    }
    await fetchData();
    setIsDialogOpen(false);
  };

  const updateAmount = async () => {
    if (String(status) === "2") {
      await handleAmountUpdate();
    }
  };

  const handleselectchange = (_name: string, value: any) => {
    const strVal = String(value ?? "2");
    setFiltereddata([]);
    const newVlaue = strVal === "2" ? null : strVal;
    setFiltereddata(filterByStatus(tabledata, newVlaue));
    setStatus(strVal);
  };

  const handleTenureMonth = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const maxTenure = Number(LoanData?.TENURE_MONTH);

    if (value === "") {
      setTENURE_MONTH("");
      return;
    }

    const numericValue = Number(value);
    if (numericValue > maxTenure) {
      toast({
        title: `Tenure month cannot be greater than ${maxTenure}`,
        variant: "destructive",
      });
      return;
    }

    setTENURE_MONTH(numericValue);
  };

  const handleSANC_AMOUNT = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const maxAmount = Number(LoanData?.REQ_AMOUNT || 0);

    if (value === "") {
      setSANCAmount((prev) => ({
        ...prev,
        SANC_AMOUNT: "",
      }));
      return;
    }

    const numericValue = Number(value);

    if (numericValue > maxAmount) {
      toast({
        title: `Approved amount cannot be greater than ${maxAmount}`,
        variant: "destructive",
      });
      return;
    }

    setSANCAmount((prev) => ({
      ...prev,
      SANC_AMOUNT: numericValue,
    }));
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 dark:text-white">
            Approver grid
          </h1>
          <p className="text-md sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
            Review requests waiting at your level. Select rows, add a remark, then approve or reject.
          </p>
        </div>

 
      </div>

      {/* Filter Card (Date from, Date to, Status, Show — no Approving as / Level 1,2,3) */}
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

          <div className="lg:col-span-3">
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Status
            </label>
            <Eselect
              name="status"
              option={options}
              initialValue={status}
              handleInputChange={handleselectchange}
              placeholder="Select status"
              className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
            />
          </div>

          <div className="lg:col-span-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <AButton
              type="button"
              variant="primary"
              onClick={handleclick}
              className="w-full sm:w-auto !h-11 sm:!h-12 !px-6 !text-sm sm:!text-md !rounded-lg !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
            >
              Show
            </AButton>
           
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
            {filtereddata.length} request{filtereddata.length === 1 ? "" : "s"}
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            Double-click a row to edit sanctioned amount & tenure
          </span>
        </div>

        <ServiceTablePagination
          columns={columns}
          data={filtereddata}
          check={String(status) === "2"}
          selectValue="UTD"
          setsellectedrowdata={setsellectedrowdata}
          onRowDoubleClick={handleRowDoubleClick}
          showTopSearch={true}
          searchPlaceholder="Search name, code, reason..."
          showExcelExport={true}
          showColumnFilters={false}
          height="380px"
          containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-4 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-4 [&_td]:!text-[13px] [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
        />
      </div>

      {/* Bottom Remark & Approve / Reject Action Bar */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 whitespace-nowrap shrink-0">
            {selectedrowdata.length > 0
              ? `${selectedrowdata.length} selected`
              : "Select requests"}
          </span>

          <div className="flex-1 min-w-0">
            <Einput
              name="remark"
              type="text"
              placeholder="Remark (shown to the employee and next approver)"
              value={remark || ""}
              handleInputChange={(_n, val) => setRemark(val)}
              className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
            />
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
            <AButton
              type="button"
              variant="outline"
              onClick={handlereject}
              className="w-full sm:w-auto !h-11 !px-5 !text-sm !rounded-lg !border-rose-300 !text-rose-600 hover:!bg-rose-50 dark:!border-rose-800 dark:!text-rose-400 dark:hover:!bg-rose-950/40 font-semibold cursor-pointer"
            >
              Reject
            </AButton>

            <AButton
              type="button"
              variant="primary"
              onClick={handleapprove}
              className="w-full sm:w-auto !h-11 !px-5 !text-sm !rounded-lg !bg-emerald-600 hover:!bg-emerald-700 !text-white font-semibold cursor-pointer"
            >
              Approve
            </AButton>
          </div>
        </div>
      </div>

      {/* Row Double-Click Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-full max-w-screen-lg p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-slate-900 dark:text-white">
              {LoanData.OnBehalfEmpCodeName}&apos;s Details
            </DialogTitle>
            <hr className="border-slate-200 dark:border-slate-800 my-2" />
            <DialogDescription asChild>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-sm text-slate-700 dark:text-slate-300">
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
                  <div className="w-2/3">
                    <input
                      onChange={handleSANC_AMOUNT}
                      value={SANCAMOUNT.SANC_AMOUNT ?? ""}
                      type="number"
                      name="SANC_AMOUNT"
                      className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex items-center">
                  <span className="w-1/3 font-medium text-slate-500">Tenure Month</span>
                  <span className="w-1/12 text-center">:</span>
                  <div className="w-2/3">
                    <input
                      type="number"
                      name="TENURE_MONTH"
                      value={TENURE_MONTH}
                      onChange={handleTenureMonth}
                      className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {String(status) === "2" && (
                  <div className="md:col-span-2 flex justify-end pt-2">
                    <AButton
                      type="button"
                      variant="primary"
                      onClick={updateAmount}
                      className="!h-10 !px-6 !rounded-lg !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
                    >
                      Update
                    </AButton>
                  </div>
                )}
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
