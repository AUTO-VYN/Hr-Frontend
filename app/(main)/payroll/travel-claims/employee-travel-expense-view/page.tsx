"use client";

import React, { useCallback, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { Search, Receipt, X, Eye, Users } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import Einput from "@/components/atoms/Einput";
import AButton from "@/components/atoms/Button";
import DataTable from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";

// --------------------------------------------------
// API
// --------------------------------------------------

const TEAM_TRAVEL_API = "/mobile/viewTravelExpence";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type TravelDetail = {
  Tran_Id?: any;
  SrNo?: any;
  Exp_Date?: any;
  Exp_Type?: any;
  Expenses?: any;
  Exp_Limit?: any;
  Remark?: any;
  status?: any;
  act_status?: any;
  head_remark?: any;
  Head_remark?: any;
  Head_remark_by?: any;
  loc_name?: any;
  image?: any;
  [key: string]: any;
};

type TravelMaster = {
  tran_id?: any;
  Inv_Date?: any;
  EMP_CODE?: any;
  Emp_Name?: any;
  exp_count?: any;
  exp_sum?: any;
  stat?: any;
  TRAVEL_DTL?: TravelDetail[];
  [key: string]: any;
};

type TravelTableRow = {
  id: string;
  tran_id: string;
  srno: string;
  emp_code: string;
  emp_name: string;
  claim_date: any;
  exp_date: any;
  exp_type: string;
  exp_limit: number;
  expenses: number;
  approved_amount: number;
  remark: string;
  location: string;
  act_status: any;
  status: string;
  image: any;
  original: TravelDetail;
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getCurrentDate = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const getPreviousDate = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const getText = (...values: any[]): string => {
  for (const value of values) {
    if (value !== null && value !== undefined && String(value).trim() !== "") {
      return String(value).trim();
    }
  }

  return "";
};

const getAmount = (value: any): number => {
  const amount = Number(String(value ?? 0).replace(/[₹,\s]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
};

const formatAmount = (value: number) =>
  `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value: any): string => {
  if (!value) return "—";

  const actualValue =
    typeof value === "object"
      ? value?.date || value?.Date || value?.value
      : value;

  if (!actualValue) return "—";

  const date = new Date(actualValue);

  if (Number.isNaN(date.getTime())) {
    return String(actualValue);
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const getResponseArray = (response: any): any[] => {
  if (Array.isArray(response)) return response;

  const possibleArrays = [
    response?.Result,
    response?.result,
    response?.Data,
    response?.data,
    response?.records,
    response?.rows,
    response?.Table,
    response?.recordset,
  ];

  return possibleArrays.find(Array.isArray) || [];
};

const showSideAlert = (
  message: string,
  type: "success" | "error" | "warning" | "info" = "info",
) => {
  Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
  }).fire({
    icon: type,
    title: message,
  });
};

// --------------------------------------------------
// STATUS HELPERS
// --------------------------------------------------

const isApproved = (detail: TravelDetail) => {
  const status = getText(detail?.status, detail?.STATUS).toLowerCase();

  if (status === "approved") return true;

  return (
    detail?.act_status !== null &&
    detail?.act_status !== undefined &&
    String(detail.act_status).trim() !== "" &&
    Number(detail.act_status) === 1
  );
};

const isRejected = (detail: TravelDetail) => {
  const status = getText(detail?.status, detail?.STATUS).toLowerCase();

  if (status.includes("reject")) return true;

  return (
    detail?.act_status !== null &&
    detail?.act_status !== undefined &&
    String(detail.act_status).trim() !== "" &&
    (Number(detail.act_status) === 0 || Number(detail.act_status) === 2)
  );
};

const getDetailStatus = (detail: TravelDetail): string => {
  if (isApproved(detail)) return "APPROVED";
  if (isRejected(detail)) return "REJECTED";

  return "PENDING";
};

// --------------------------------------------------
// MAP API RESPONSE
// --------------------------------------------------

const mapTravelMasters = (result: any[]): TravelMaster[] => {
  return result.map((master: any) => ({
    ...master,

    EMP_CODE: getText(
      master?.EMP_CODE,
      master?.Emp_Code,
      master?.EMPCODE,
      master?.empcode,
    ),

    Emp_Name: getText(
      master?.Emp_Name,
      master?.EMP_NAME,
      master?.EMPLOYEENAME,
      master?.EmployeeName,
    ),

    tran_id: getText(master?.tran_id, master?.Tran_Id, master?.TRAN_ID),

    exp_sum: getAmount(master?.exp_sum ?? master?.EXP_SUM),

    TRAVEL_DTL: Array.isArray(master?.TRAVEL_DTL)
      ? master.TRAVEL_DTL.map((detail: any) => ({
          ...detail,

          Tran_Id: getText(detail?.Tran_Id, detail?.TRAN_ID, master?.tran_id),

          SrNo: getText(detail?.SrNo, detail?.SRNO, detail?.Sr_No),

          Exp_Type: getText(
            detail?.Exp_Type,
            detail?.EXP_TYPE,
            detail?.Expense_Type,
          ),

          Expenses: getAmount(detail?.Expenses ?? detail?.EXPENSES),

          Exp_Limit: getAmount(detail?.Exp_Limit ?? detail?.EXP_LIMIT),

          Exp_Date: getText(detail?.Exp_Date, detail?.EXP_DATE),

          Remark: getText(detail?.Remark, detail?.REMARK),
        }))
      : [],
  }));
};

// --------------------------------------------------
// IMAGE HELPER
// --------------------------------------------------

const getImageSource = (image: any): string => {
  if (!image) return "";

  if (typeof image === "object") {
    image =
      image?.url ||
      image?.URL ||
      image?.path ||
      image?.Path ||
      image?.image ||
      image?.Image ||
      image?.data;
  }

  if (!image || typeof image !== "string") return "";

  const value = image.trim();

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:image/")
  ) {
    return value;
  }

  // Base64 image
  if (value.length > 100 && /^[A-Za-z0-9+/=\s]+$/.test(value)) {
    return `data:image/jpeg;base64,${value.replace(/\s/g, "")}`;
  }

  // Relative image path
  if (value.startsWith("/")) {
    return `${process.env.NEXT_PUBLIC_URL}${value}`;
  }

  return value;
};

// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

export default function TeamTravelExpensePage() {
  const user = useCurrentUser();

  // --------------------------------------------------
  // STATES
  // --------------------------------------------------

  const [dateFrom, setDateFrom] = useState(getPreviousDate(30));
  const [dateTo, setDateTo] = useState(getCurrentDate());

  const [masters, setMasters] = useState<TravelMaster[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const [selectedDetail, setSelectedDetail] = useState<TravelTableRow | null>(
    null,
  );

  const loggedInEmpCode = getText(
    user?.EMPCODE,
    user?.Emp_Code,
    user?.empcode,
    user?.id,
  );

  // --------------------------------------------------
  // DATE CHANGE
  // --------------------------------------------------

  const handleDateChange = (name: string, value: string) => {
    if (name === "dateFrom") setDateFrom(value);
    if (name === "dateTo") setDateTo(value);
  };

  // --------------------------------------------------
  // FETCH TEAM TRAVEL EXPENSE
  // --------------------------------------------------

  const fetchTeamExpenses = useCallback(async () => {
    if (!user?.Comp_Code || !loggedInEmpCode) {
      showSideAlert(
        "Employee or company information missing. Please login again.",
        "warning",
      );
      return;
    }

    if (!dateFrom || !dateTo) {
      showSideAlert("Please select both dates.", "warning");
      return;
    }

    if (new Date(dateFrom) > new Date(dateTo)) {
      showSideAlert("From date cannot be greater than To date.", "warning");
      return;
    }

    setLoading(true);
    setHasSearched(false);
    setSelectedDetail(null);

    try {
      const params = {
        Comp_Code: user.Comp_Code,
        EMPCODE: loggedInEmpCode,
      };

      console.log("Team Travel Expense Params:", params);

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}${TEAM_TRAVEL_API}`,
        {
          params,
          headers: {
            compcode: user.Comp_Code,
          },
        },
      );

      console.log("Team Travel Expense Response:", response.data);

      const responseData = response?.data;

      if (
        responseData?.Status === false ||
        responseData?.status === false ||
        responseData?.success === false
      ) {
        throw new Error(
          responseData?.Message ||
            responseData?.message ||
            "Unable to fetch team travel expenses.",
        );
      }

      const result = getResponseArray(responseData);
      const mapped = mapTravelMasters(result);

      // Client-side date filter
      const filtered = mapped.filter((item) => {
        const rawDate =
          typeof item.Inv_Date === "object"
            ? item.Inv_Date?.date
            : item.Inv_Date;

        if (!rawDate) return true;

        const claimDate = new Date(rawDate);
        const from = new Date(`${dateFrom}T00:00:00`);
        const to = new Date(`${dateTo}T23:59:59`);

        return claimDate >= from && claimDate <= to;
      });

      console.log("Mapped Travel Masters:", mapped);
      console.log("Filtered Travel Masters:", filtered);

      setMasters(filtered);
      setHasSearched(true);

      if (filtered.length === 0) {
        showSideAlert("No travel expense records found.", "info");
      } else {
        showSideAlert(
          `${filtered.length} travel transactions fetched successfully.`,
          "success",
        );
      }
    } catch (error: any) {
      console.error("Team Travel Expense Error:", error);

      setMasters([]);
      setHasSearched(true);

      Swal.fire({
        icon: "error",
        title: "Unable to fetch report",
        text:
          error?.response?.data?.Message ||
          error?.response?.data?.message ||
          error?.message ||
          "Something went wrong.",
      });
    } finally {
      setLoading(false);
    }
  }, [user?.Comp_Code, loggedInEmpCode, dateFrom, dateTo]);

  // --------------------------------------------------
  // FLATTEN DATA FOR DATATABLE
  // --------------------------------------------------

  const tableData = useMemo<TravelTableRow[]>(() => {
    const rows: TravelTableRow[] = [];

    masters.forEach((master, masterIndex) => {
      const details = master?.TRAVEL_DTL || [];

      details.forEach((detail, detailIndex) => {
        const expenseAmount = getAmount(detail?.Expenses);

        const detailStatus = getDetailStatus(detail);

        rows.push({
          id: `${getText(master?.tran_id, masterIndex)}_${getText(
            detail?.SrNo,
            detailIndex,
          )}`,

          tran_id: getText(detail?.Tran_Id, master?.tran_id),

          srno: getText(detail?.SrNo, detail?.SRNO, detailIndex + 1),

          emp_code: getText(master?.EMP_CODE),

          emp_name: getText(master?.Emp_Name, master?.EMP_CODE),

          claim_date: master?.Inv_Date,

          exp_date: detail?.Exp_Date,

          exp_type: getText(detail?.Exp_Type),

          exp_limit: getAmount(detail?.Exp_Limit),

          expenses: expenseAmount,

          approved_amount: detailStatus === "APPROVED" ? expenseAmount : 0,

          remark: getText(detail?.Remark, detail?.REMARK),

          location: getText(
            detail?.loc_name,
            detail?.LOCATION,
            detail?.Location,
            detail?.location,
          ),

          act_status: detail?.act_status,

          status: detailStatus,

          image:
            detail?.image ||
            detail?.IMAGE ||
            detail?.Image ||
            detail?.Img ||
            detail?.img ||
            detail?.EXP_IMAGE ||
            detail?.EXPENSE_IMAGE ||
            "",

          original: detail,
        });
      });
    });

    return rows;
  }, [masters]);

  // --------------------------------------------------
  // SUMMARY
  // --------------------------------------------------

  const summary = useMemo(() => {
    const totalAmount = tableData.reduce((sum, row) => sum + row.expenses, 0);

    const approvedAmount = tableData.reduce(
      (sum, row) => sum + row.approved_amount,
      0,
    );

    return {
      claims: masters.length,
      expenseCount: tableData.length,
      totalAmount,
      approvedAmount,
      awaitingAmount: Math.max(0, totalAmount - approvedAmount),
    };
  }, [masters, tableData]);

  // --------------------------------------------------
  // DATATABLE COLUMNS
  // --------------------------------------------------

  const columns = useMemo(
    () => [
      {
        Header: "SR NO.",
        accessor: "tran_id",
        minWidth: 70,
        width: 80,
      },
      {
        Header: "EMPLOYEE",
        accessor: "emp_name",
        minWidth: 160,
        width: 190,
        Cell: ({ row, value }: any) => (
          <div>
            <div className="font-semibold text-slate-800 dark:text-slate-100">
              {value || "—"}
            </div>
            <div className="text-[11px] text-slate-500">
              {row.original.emp_code}
            </div>
          </div>
        ),
      },
      {
        Header: "Total Expense",
        accessor: "srno",
        minWidth: 110,
        width: 125,
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {formatAmount(getAmount(value))}
          </span>
        ),
      },
      {
        Header: "Total Approved",
        accessor: "approved_amount",
        minWidth: 110,
        width: 125,
        Cell: ({ value }: any) => (
          <span className="font-semibold text-green-700">
            {formatAmount(getAmount(value))}
          </span>
        ),
      },
      {
        Header: "Total Amount",
        accessor: "expenses",
        minWidth: 110,
        width: 125,
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {formatAmount(getAmount(value))}
          </span>
        ),
      },
      {
        Header: "STATUS",
        accessor: "status",
        minWidth: 110,
        width: 125,
        Cell: ({ value }: any) => {
          const approved = value === "APPROVED";
          const rejected = value === "REJECTED";

          return (
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                approved
                  ? "bg-green-50 text-green-700"
                  : rejected
                    ? "bg-red-50 text-red-700"
                    : "bg-amber-50 text-amber-700"
              }`}
            >
              {value || "PENDING"}
            </span>
          );
        },
      },
      {
        Header: "ACTION",
        accessor: "id",
        minWidth: 90,
        width: 100,
        Cell: ({ row }: any) => (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setSelectedDetail(row.original);
            }}
            className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <Eye size={13} />
            View
          </button>
        ),
      },
    ],
    [],
  );

  // --------------------------------------------------
  // CLOSE DIALOG
  // --------------------------------------------------

  const closeDialog = () => {
    setSelectedDetail(null);
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="min-h-screen min-w-0 bg-[#f7f9fc] p-3 dark:bg-[#0b1220] sm:p-4 lg:p-5">
      <HashloaderComponent isLoading={loading} />

      <div className="mx-auto max-w-[1800px] space-y-4">
        {/* PAGE HEADER */}

        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold leading-tight text-[#152b4b] dark:text-slate-100 sm:text-[15px]">
              Travel Expense Myself
            </h1>

            <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400 sm:text-[13px]">
              Claims you've submitted and where each one is in approval. Open a
              row to see its details.
            </p>
          </div>
        </div>

        {/* FILTER SECTION */}

        <div className="rounded-xl border border-[#e1e7ef] bg-white p-4 shadow-[0_2px_8px_rgba(15,23,42,0.02)] dark:border-slate-700 dark:bg-slate-900">
          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[205px_205px_auto]">
            <div className="min-w-0">
              <Einput
                name="dateFrom"
                type="date"
                title="Date from"
                value={dateFrom}
                handleInputChange={handleDateChange}
                className="h-[41px] w-full"
              />
            </div>

            <div className="min-w-0">
              <Einput
                name="dateTo"
                type="date"
                title="Date to"
                value={dateTo}
                handleInputChange={handleDateChange}
                className="h-[41px] w-full"
              />
            </div>

            <div>
              <AButton
                type="button"
                onClick={fetchTeamExpenses}
                disabled={loading}
                className="inline-flex h-[41px] w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-7 text-[13px] font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50 sm:w-auto"
              >
                <Search size={15} />
                Show
              </AButton>
            </div>
          </div>

          <div className="mt-2 text-right text-[11px] text-slate-500 dark:text-slate-400">
            Showing {formatDate(dateFrom)} to {formatDate(dateTo)}
          </div>
        </div>

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-[#e1e7ef] bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-[12px] font-medium text-slate-500 dark:text-slate-400">
              <span className="h-2 w-2 rounded-full bg-indigo-600" />
              Claims raised
            </div>

            <div className="mt-2 text-[24px] font-bold leading-none text-[#152b4b] dark:text-slate-100">
              {summary.claims}
            </div>
          </div>

          <div className="rounded-xl border border-[#e1e7ef] bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-[12px] font-medium text-slate-500 dark:text-slate-400">
              <span className="h-2 w-2 rounded-full bg-indigo-300" />
              Total amount
            </div>

            <div className="mt-2 text-[24px] font-bold leading-none text-[#152b4b] dark:text-slate-100">
              {formatAmount(summary.totalAmount)}
            </div>
          </div>

          <div className="rounded-xl border border-[#e1e7ef] bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-[12px] font-medium text-slate-500 dark:text-slate-400">
              <span className="h-2 w-2 rounded-full bg-green-600" />
              Approved amount
            </div>

            <div className="mt-2 text-[24px] font-bold leading-none text-[#152b4b] dark:text-slate-100">
              {formatAmount(summary.approvedAmount)}
            </div>
          </div>

          <div className="rounded-xl border border-[#e1e7ef] bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-[12px] font-medium text-slate-500 dark:text-slate-400">
              <span className="h-2 w-2 rounded-full bg-amber-600" />
              Awaiting approval
            </div>

            <div className="mt-2 text-[24px] font-bold leading-none text-[#152b4b] dark:text-slate-100">
              {formatAmount(summary.awaitingAmount)}
            </div>
          </div>
        </div>

        {/* MAIN DATATABLE */}

        <div className="min-w-0 overflow-hidden rounded-xl border border-[#e1e7ef] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.02)] dark:border-slate-700 dark:bg-slate-900">
          <div className="flex min-w-0 flex-col gap-3 border-b border-[#e8edf5] p-3.5 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-indigo-600" />

              <p className="text-[13px] font-semibold text-[#152b4b] dark:text-slate-100">
                Travel Expense Details
              </p>
            </div>

            <span className="text-[11px] text-slate-500">
              {tableData.length} expense records
            </span>
          </div>

          {!hasSearched ? (
            <div className="flex min-h-[270px] flex-col items-center justify-center px-4 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800">
                <Receipt size={24} className="text-slate-400" />
              </div>

              <h3 className="mt-3 text-[14px] font-semibold text-[#152b4b] dark:text-slate-100">
                Team travel expense
              </h3>

              <p className="mt-1 max-w-[400px] text-[12px] leading-5 text-slate-500 dark:text-slate-400">
                Select the date range and click Show to view team travel expense
                records.
              </p>
            </div>
          ) : tableData.length === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center px-4 text-center">
              <Search size={25} className="text-slate-400" />

              <h3 className="mt-3 text-[14px] font-semibold text-[#152b4b] dark:text-slate-100">
                No records found
              </h3>

              <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
                No travel expense records found for the selected date range.
              </p>
            </div>
          ) : (
            <div className="p-3">
              <DataTable
                columns={columns}
                data={tableData}
                showTopSearch={true}
                showExcelExport={true}
                resetFilters={true}
                showColumnFilters={true}
                showPageSizeInFooter={true}
              />
            </div>
          )}
        </div>
      </div>

      {/* CUSTOMER DETAILS DIALOG */}

      {selectedDetail && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/75 p-3 sm:p-5"
          onClick={closeDialog}
        >
          <div
            className="relative flex max-h-[94vh] w-full max-w-[960px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-[#f3f8fe] shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(event) => event.stopPropagation()}
          >
            {/* DIALOG HEADER */}

            <div className="flex items-center justify-between border-b border-slate-300 px-5 py-3 dark:border-slate-700">
              <h2 className="text-[19px] font-semibold text-black dark:text-white">
                Customer Details
              </h2>

              <button
                type="button"
                onClick={closeDialog}
                className="rounded-md p-1 text-black transition hover:bg-slate-200 dark:text-white dark:hover:bg-slate-700"
              >
                <X size={21} />
              </button>
            </div>

            {/* DIALOG BODY */}

            <div className="overflow-y-auto p-4 sm:p-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-[1fr_310px]">
                {/* DETAILS */}

                <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                  <div className="grid grid-cols-[115px_1fr] items-start gap-2">
                    <span className="text-[14px] font-bold text-black dark:text-slate-200">
                      TRAN_ID:
                    </span>

                    <span className="break-words text-[14px] text-slate-800 dark:text-slate-200">
                      {selectedDetail.tran_id || "—"}
                    </span>
                  </div>

                  <div className="grid grid-cols-[115px_1fr] items-start gap-2">
                    <span className="text-[14px] font-bold text-black dark:text-slate-200">
                      SRNO:
                    </span>

                    <span className="text-[14px] text-slate-800 dark:text-slate-200">
                      {selectedDetail.srno || "—"}
                    </span>
                  </div>

                  <div className="grid grid-cols-[115px_1fr] items-start gap-2">
                    <span className="text-[14px] font-bold text-black dark:text-slate-200">
                      EXP_LIMIT
                    </span>

                    <span className="text-[14px] text-slate-800 dark:text-slate-200">
                      {selectedDetail.exp_limit.toFixed(2)}
                    </span>
                  </div>

                  <div className="grid grid-cols-[115px_1fr] items-start gap-2">
                    <span className="text-[14px] font-bold text-black dark:text-slate-200">
                      EXP_TYPE
                    </span>

                    <span className="break-words text-[14px] text-slate-800 dark:text-slate-200">
                      {selectedDetail.exp_type || "—"}
                    </span>
                  </div>

                  <div className="grid grid-cols-[115px_1fr] items-start gap-2">
                    <span className="text-[14px] font-bold text-black dark:text-slate-200">
                      EXPENSES
                    </span>

                    <span className="text-[14px] text-slate-800 dark:text-slate-200">
                      {selectedDetail.expenses.toFixed(2)}
                    </span>
                  </div>

                  <div className="grid grid-cols-[115px_1fr] items-start gap-2">
                    <span className="text-[14px] font-bold text-black dark:text-slate-200">
                      REMARK
                    </span>

                    <span className="break-words text-[14px] text-slate-800 dark:text-slate-200">
                      {selectedDetail.remark || "—"}
                    </span>
                  </div>

                  <div className="grid grid-cols-[115px_1fr] items-start gap-2">
                    <span className="text-[14px] font-bold text-black dark:text-slate-200">
                      LOCATION:
                    </span>

                    <span className="break-words text-[14px] text-slate-800 dark:text-slate-200">
                      {selectedDetail.location || "—"}
                    </span>
                  </div>

                  <div className="grid grid-cols-[115px_1fr] items-start gap-2">
                    <span className="text-[14px] font-bold text-black dark:text-slate-200">
                      STATUS:
                    </span>

                    <span
                      className={`text-[19px] font-bold ${
                        selectedDetail.status === "APPROVED"
                          ? "text-green-700"
                          : selectedDetail.status === "REJECTED"
                            ? "text-red-600"
                            : "text-amber-600"
                      }`}
                    >
                      {selectedDetail.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-[115px_1fr] items-start gap-2">
                    <span className="text-[14px] font-bold text-black dark:text-slate-200">
                      EMPLOYEE:
                    </span>

                    <span className="break-words text-[14px] text-slate-800 dark:text-slate-200">
                      {selectedDetail.emp_name || "—"}
                    </span>
                  </div>

                  <div className="grid grid-cols-[115px_1fr] items-start gap-2">
                    <span className="text-[14px] font-bold text-black dark:text-slate-200">
                      EXP DATE:
                    </span>

                    <span className="text-[14px] text-slate-800 dark:text-slate-200">
                      {formatDate(selectedDetail.exp_date)}
                    </span>
                  </div>
                </div>

                {/* IMAGE */}

                <div className="min-w-0">
                  <h3 className="mb-3 text-[14px] font-bold text-black dark:text-slate-200">
                    IMAGE:
                  </h3>

                  <div className="flex h-[190px] w-full items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 sm:h-[220px]">
                    {getImageSource(selectedDetail.image) ? (
                      <img
                        src={getImageSource(selectedDetail.image)}
                        alt="Expense bill"
                        className="h-full w-full object-contain"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <Receipt size={34} />
                        <span className="text-[12px]">Image not available</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* EMPLOYEE INFORMATION */}

              <div className="mt-5 border-t border-slate-200 pt-3 dark:border-slate-700">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="text-[12px] text-slate-600 dark:text-slate-300">
                    <span className="font-bold">Employee Code: </span>
                    {selectedDetail.emp_code || "—"}
                  </div>

                  <div className="text-[12px] text-slate-600 dark:text-slate-300">
                    <span className="font-bold">Claim Date: </span>
                    {formatDate(selectedDetail.claim_date)}
                  </div>
                </div>
              </div>
            </div>

            {/* DIALOG FOOTER */}

            <div className="flex justify-end border-t border-slate-200 px-5 py-3 dark:border-slate-700">
              <button
                type="button"
                onClick={closeDialog}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
