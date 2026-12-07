"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  ChevronDown,
  ChevronRight,
  Search,
  FileSpreadsheet,
  Users,
} from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import DataTable from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";

// ======================================================
// API CONFIGURATION
// ======================================================

const TEAM_TRAVEL_API = "/mobile/viewTravelExpence";
const EMPLOYEE_API = "/Mobile/GetEmployeeList";
// const VIEW_EXPENSE_API = "/mobile/viewTravelExpence";
const APPROVE_API = "/Mobile/approveExpense";
const REJECT_API = "/Mobile/rejectExpense";

// ======================================================
// TYPES
// ======================================================

type TravelClaim = {
  UTD?: number | string;
  CLAIM_ID?: number | string;
  CLAIM_NO?: string;
  EMP_CODE?: string;
  EMP_NAME?: string;
  DESIGNATION?: string;
  CLAIM_DATE?: string;
  FROM_DATE?: string;
  TO_DATE?: string;
  PURPOSE?: string;
  DESCRIPTION?: string;
  AMOUNT?: number | string;
  APPROVED_AMOUNT?: number | string;
  STATUS?: string;
  PENDING_AT?: string;

  // Existing approval API fields
  TRAN_ID?: number | string;
  SRNO?: number | string;
  act_status?: number | string | null;
  status?: number | string | null;
  image?: string;

  [key: string]: any;
};

type TeamEmployee = {
  EMP_CODE: string;
  EMP_NAME: string;
  DESIGNATION: string;
  TOTAL_CLAIMS: number;
  APPROVED: number;
  TOTAL_AMOUNT: number;
  APPROVED_AMOUNT: number;
  PENDING_AT: string;
  claims: TravelClaim[];
};

type Summary = {
  claims: number;
  totalAmount: number;
  approvedAmount: number;
  awaitingAmount: number;
};

type EmployeeOption = {
  value: string;
  label: string;
};

// ======================================================
// HELPERS
// ======================================================

const getDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDefaultFromDate = () => {
  const date = new Date();
  date.setDate(date.getDate() - 30);
  return getDateString(date);
};

const getText = (...values: any[]): string => {
  for (const value of values) {
    if (value !== null && value !== undefined && String(value).trim() !== "") {
      return String(value).trim();
    }
  }

  return "";
};

const getAmount = (...values: any[]): number => {
  for (const value of values) {
    if (value !== null && value !== undefined && value !== "") {
      const amount = Number(value);
      return Number.isFinite(amount) ? amount : 0;
    }
  }

  return 0;
};

const formatAmount = (value: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
};

const formatDate = (value: any) => {
  if (!value) return "—";

  const rawDate = typeof value === "object" ? value.date : value;

  if (!rawDate) return "—";

  const date = new Date(rawDate);

  if (Number.isNaN(date.getTime())) {
    return String(rawDate);
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getArray = (response: any): any[] => {
  if (Array.isArray(response)) return response;

  const possibleArrays = [
    response?.Result,
    response?.result,
    response?.data?.Result,
    response?.data?.result,
    response?.data?.claims,
    response?.data?.data,
    response?.claims,
    response?.records,
    response?.rows,
    response?.recordset,
    response?.Table,
    response?.data,
  ];

  return possibleArrays.find(Array.isArray) || [];
};

const getErrorMessage = (error: any) =>
  error?.response?.data?.message ||
  error?.response?.data?.Message ||
  error?.response?.data?.error ||
  error?.message ||
  "Unable to fetch team travel expenses.";

const getStatus = (claim: TravelClaim) => {
  const rawStatus = getText(
    claim.STATUS,
    claim.Status,
    claim.APPROVAL_STATUS,
    claim.Approval_Status,
    claim.EXP_STATUS,
  );

  if (rawStatus) return rawStatus;

  if (claim.act_status === 1 || claim.act_status === "1") {
    return "Approved";
  }

  if (claim.act_status === 2 || claim.act_status === "2") {
    return "Rejected";
  }

  if (claim.status === 1 || claim.status === "1") {
    return "Approved";
  }

  if (claim.status === 2 || claim.status === "2") {
    return "Rejected";
  }

  return "Pending";
};

const isApproved = (status: string) => {
  const value = status.toLowerCase();

  return value.includes("approved") || value === "approve" || value === "1";
};

const isRejected = (status: string) => {
  const value = status.toLowerCase();

  return value.includes("reject") || value === "2";
};

const getPendingAt = (claim: TravelClaim) => {
  return getText(
    claim.PENDING_AT,
    claim.Pending_At,
    claim.PENDING_WITH,
    claim.Pending_With,
    claim.APPROVER,
    claim.Approver,
    claim.WAITING_AT,
    isApproved(getStatus(claim))
      ? "Approved"
      : isRejected(getStatus(claim))
        ? "Rejected"
        : "Pending",
  );
};

const getClaimKey = (claim: TravelClaim) =>
  getText(
    claim.ROW_KEY,
    [
      getText(claim.EMP_CODE),
      getText(claim.TRAN_ID, claim.Tran_Id, claim.CLAIM_ID),
      getText(claim.SRNO, claim.SrNo, claim.UTD),
    ].join("_"),
  );

const isClaimPending = (claim: TravelClaim) => {
  return (
    !isApproved(getStatus(claim)) &&
    !isRejected(getStatus(claim)) &&
    claim.act_status !== 1 &&
    claim.act_status !== "1" &&
    claim.act_status !== 2 &&
    claim.act_status !== "2"
  );
};

// ======================================================
// ALERT
// ======================================================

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

// ======================================================
// MAP API RESPONSE
// ======================================================

const mapClaim = (
  item: any,
  master: any,
  selectedEmpCode: string,
): TravelClaim => {
  const amount = getAmount(item?.Expenses);
  const status = getStatus(item);

  // Employee code master, detail ya selected employee se lo
  const empCode = getText(
    master?.EMP_CODE,
    master?.Emp_Code,
    master?.EMPCODE,
    master?.EmpCode,
    master?.Employee_Code,
    item?.EMP_CODE,
    item?.Emp_Code,
    item?.EMPCODE,
    item?.EmpCode,
    selectedEmpCode,
  );

  const tranId = getText(
    item?.Tran_Id,
    item?.TRAN_ID,
    item?.tran_id,
    master?.tran_id,
    master?.Tran_Id,
  );

  const srNo = getText(
    item?.SrNo,
    item?.SRNO,
    item?.srno,
    item?.SR_NO,
    item?.Sr_No,
  );

  const rowSrNo = getText(srNo, item?.UTD);

  let pendingAt = "Pending";

  switch (Number(master?.stat)) {
    case 1:
      pendingAt = getText(master?.Reporting_1, "Pending");
      break;
    case 2:
      pendingAt = getText(master?.Reporting_2, "Pending");
      break;
    case 3:
      pendingAt = getText(master?.Reporting_3, "Pending");
      break;
    case 4:
      pendingAt = "Completed";
      break;
  }

  return {
    ...item,

    ROW_KEY: `${empCode}_${tranId}_${rowSrNo}`,

    EMP_CODE: empCode,
    EMP_NAME: getText(
      master?.Emp_Name,
      master?.EMP_NAME,
      item?.Emp_Name,
      item?.EMP_NAME,
      empCode,
    ),

    TRAN_ID: tranId,
    SRNO: srNo,
    SrNo: srNo,

    CLAIM_ID: tranId,
    CLAIM_NO: String(tranId || ""),

    CLAIM_DATE: master?.Inv_Date?.date ?? master?.Inv_Date,

    FROM_DATE: item?.Exp_Date?.date ?? item?.Exp_Date,
    TO_DATE: item?.Exp_Date?.date ?? item?.Exp_Date,

    PURPOSE: getText(item?.Exp_Type, item?.Remark),
    DESCRIPTION: getText(item?.Remark),

    AMOUNT: amount,
    APPROVED_AMOUNT: Number(item?.act_status) === 1 ? amount : 0,

    act_status: item?.act_status,
    status: item?.status,

    STATUS: status,
    PENDING_AT: pendingAt,

    image: item?.image,
  };
};

// ======================================================
// EMPLOYEE GROUPING
// ======================================================

const mapEmployees = (claims: TravelClaim[]): TeamEmployee[] => {
  const employeeMap = new Map<string, TeamEmployee>();

  claims.forEach((claim) => {
    const code = getText(claim.EMP_CODE, "UNKNOWN");
    const name = getText(claim.EMP_NAME, "Unknown Employee");

    if (!employeeMap.has(code)) {
      employeeMap.set(code, {
        EMP_CODE: code,
        EMP_NAME: name,
        DESIGNATION: getText(claim.DESIGNATION),
        TOTAL_CLAIMS: 0,
        APPROVED: 0,
        TOTAL_AMOUNT: 0,
        APPROVED_AMOUNT: 0,
        PENDING_AT: "None pending",
        claims: [],
      });
    }

    const employee = employeeMap.get(code)!;

    employee.claims.push(claim);
    employee.TOTAL_CLAIMS += 1;
    employee.TOTAL_AMOUNT += getAmount(claim.AMOUNT);

    if (isApproved(getStatus(claim))) {
      employee.APPROVED += 1;

      employee.APPROVED_AMOUNT += getAmount(
        claim.APPROVED_AMOUNT,
        claim.AMOUNT,
      );
    }
  });

  return Array.from(employeeMap.values()).map((employee) => {
    const pendingClaims = employee.claims.filter(
      (claim) => !isApproved(getStatus(claim)) && !isRejected(getStatus(claim)),
    );

    const pendingNames = Array.from(
      new Set(pendingClaims.map((claim) => getPendingAt(claim))),
    ).filter(
      (name) =>
        name &&
        name !== "Approved" &&
        name !== "Rejected" &&
        name !== "Pending",
    );

    employee.PENDING_AT =
      pendingClaims.length === 0
        ? "None pending"
        : pendingNames.length > 0
          ? pendingNames.join(", ")
          : "Pending";

    return employee;
  });
};

// ======================================================
// MAIN PAGE
// ======================================================

export default function TeamTravelExpensePage() {
  const user = useCurrentUser();
  const router = useRouter();

  // ====================================================
  // STATES
  // ====================================================

  const [dateFrom, setDateFrom] = useState(getDefaultFromDate());
  const [dateTo, setDateTo] = useState(getDateString(new Date()));

  const [selectedEmployee, setSelectedEmployee] = useState("ALL");

  const [employees, setEmployees] = useState<TeamEmployee[]>([]);
  const [employeeList, setEmployeeList] = useState<EmployeeOption[]>([]);

  const [loading, setLoading] = useState(false);
  const [employeeLoading, setEmployeeLoading] = useState(false);
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const [search, setSearch] = useState("");
  const [expandedRows, setExpandedRows] = useState<string[]>([]);

  const [selectedClaims, setSelectedClaims] = useState<string[]>([]);
  const [remark, setRemark] = useState("");

  const [summary, setSummary] = useState<Summary>({
    claims: 0,
    totalAmount: 0,
    approvedAmount: 0,
    awaitingAmount: 0,
  });

  // ====================================================
  // API HEADERS
  // ====================================================

  const apiHeaders = useMemo(
    () => ({
      compcode: user?.Comp_Code,
      name: user?.name,
    }),
    [user?.Comp_Code, user?.name],
  );

  // ====================================================
  // RESET SUMMARY
  // ====================================================

  const resetSummary = useCallback(() => {
    setSummary({
      claims: 0,
      totalAmount: 0,
      approvedAmount: 0,
      awaitingAmount: 0,
    });
  }, []);

  // ====================================================
  // EMPLOYEE DROPDOWN API
  // ====================================================

  const fetchEmployeeList = useCallback(async () => {
    if (!user?.Comp_Code || !user?.EMPCODE) return;

    setEmployeeLoading(true);

    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}${EMPLOYEE_API}`,
        {
          params: {
            compcode: user.Comp_Code,
            name: user.name,
            GEL_EMPCODE: user.EMPCODE,
          },
          headers: apiHeaders,
        },
      );

      console.log("Team Employee List Response:", response.data);

      const rawEmployees = getArray(response.data);

      const options: EmployeeOption[] = rawEmployees
        .map((item: any) => {
          const code = getText(
            item?.EMP_Code,
            item?.EmpCode,
            item?.EMPCODE,
            item?.EMP_CODE,
            item?.Emp_Code,
          );

          const name = getText(
            item?.Emp_Name,
            item?.EMP_NAME,
            item?.EmployeeName,
            item?.name,
          );

          if (!code) return null;

          return {
            value: String(code),
            label: String(name || code).trim(),
          };
        })
        .filter(Boolean) as EmployeeOption[];

      const uniqueOptions = Array.from(
        new Map(options.map((item) => [item.value, item])).values(),
      );

      setEmployeeList([
        { value: "ALL", label: "All team members" },
        ...uniqueOptions,
      ]);
    } catch (error: any) {
      console.error("Employee List API Error:", error);

      showSideAlert(
        error?.response?.data?.Message ||
          error?.response?.data?.message ||
          "Unable to load employee list.",
        "error",
      );
    } finally {
      setEmployeeLoading(false);
    }
  }, [user?.Comp_Code, user?.EMPCODE, user?.name, apiHeaders]);

  // ====================================================
  // VALIDATION
  // ====================================================

  const validateFilters = useCallback(() => {
    if (!dateFrom || !dateTo) {
      showSideAlert("Please select both dates.", "warning");
      return false;
    }

    const from = new Date(`${dateFrom}T00:00:00`);
    const to = new Date(`${dateTo}T00:00:00`);

    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
      showSideAlert("Please select valid dates.", "warning");
      return false;
    }

    if (from > to) {
      showSideAlert("Date from cannot be greater than date to.", "warning");
      return false;
    }

    return true;
  }, [dateFrom, dateTo]);

  // ====================================================
  // EXPAND EMPLOYEE ROW
  // ====================================================

  const toggleRow = useCallback((employeeCode: string) => {
    setExpandedRows((previous) =>
      previous.includes(employeeCode)
        ? previous.filter((code) => code !== employeeCode)
        : [...previous, employeeCode],
    );
  }, []);

  // ====================================================
  // STATUS BADGE
  // ====================================================

  const renderStatus = useCallback((status: string) => {
    const approved = isApproved(status);
    const rejected = isRejected(status);

    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
          approved
            ? "bg-green-50 text-green-700"
            : rejected
              ? "bg-red-50 text-red-700"
              : "bg-amber-50 text-amber-700"
        }`}
      >
        {status}
      </span>
    );
  }, []);

  // ====================================================
  // FETCH TEAM TRAVEL EXPENSE
  // ====================================================

  // ====================================================
  // FETCH TEAM TRAVEL EXPENSE
  // ====================================================

  const fetchTeamExpenses = useCallback(async () => {
    if (!user?.Comp_Code) {
      showSideAlert(
        "Company information missing. Please login again.",
        "warning",
      );
      return;
    }

    if (!user?.EMPCODE) {
      showSideAlert("Employee Code missing. Please login again.", "warning");
      return;
    }

    if (!user?.branch) {
      showSideAlert("Branch information missing.", "warning");
      return;
    }

    if (!validateFilters()) return;
    if (selectedEmployee === "ALL") {
      setEmployees([]);
      resetSummary();
      setHasSearched(false);
      return;
    }

    setLoading(true);
    setHasSearched(false);
    setExpandedRows([]);
    setSelectedClaims([]);

    try {
      const payload = {
        dateFrom,
        dateTo,

        // Selected employee whose expenses are being viewed
        EMPCODE: String(selectedEmployee),

        // Logged-in approver's employee code
        Appr_Code: String(user.EMPCODE),

        Loc_code: String(user.branch),
      };

      console.log("Team Travel Expense Payload:", payload);

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}${TEAM_TRAVEL_API}`,
        {
          params: payload,
          headers: apiHeaders,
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
      const rawClaims = getArray(responseData);

      // TRAVEL_MST + TRAVEL_DTL flatten
   const mappedClaims: TravelClaim[] = rawClaims.flatMap((master: any) => {
  const details = Array.isArray(master?.TRAVEL_DTL)
    ? master.TRAVEL_DTL
    : [];

  return details.map((detail: any) =>
    mapClaim(detail, master, String(selectedEmployee)),
  );
});

// ==========================================
// CHECK DATA NOT FOUND
// ==========================================

console.log("MAPPED TRAVEL CLAIMS:", mappedClaims);

if (mappedClaims.length === 0) {
  console.log("NO TRAVEL EXPENSE DATA FOUND");

  setEmployees([]);
  resetSummary();
  setSelectedClaims([]);
  setExpandedRows([]);
  setHasSearched(true);

  showSideAlert(
    "Employee travel expense data not found.",
    "warning",
  );

  return;
}

      console.log("SELECTED EMPLOYEE:", selectedEmployee);

console.table(
  mappedClaims.map((claim) => ({
    EMP_CODE: claim.EMP_CODE,
    TRAN_ID: claim.TRAN_ID,
    SRNO: claim.SRNO,
    ROW_KEY: claim.ROW_KEY,
  }))
);

      console.log("MAPPED TRAVEL CLAIMS:", mappedClaims);

      const mappedEmployees = mapEmployees(mappedClaims);

      console.log("MAPPED TEAM EMPLOYEES:", mappedEmployees);

      setEmployees(mappedEmployees);

      const totalClaims = mappedClaims.length;

      const totalAmount = mappedClaims.reduce(
        (sum, claim) => sum + getAmount(claim.AMOUNT),
        0,
      );

      const approvedClaims = mappedClaims.filter((claim) =>
        isApproved(getStatus(claim)),
      );

      const approvedAmount = approvedClaims.reduce(
        (sum, claim) => sum + getAmount(claim.APPROVED_AMOUNT, claim.AMOUNT),
        0,
      );

      const awaitingAmount = mappedClaims
        .filter(
          (claim) =>
            !isApproved(getStatus(claim)) && !isRejected(getStatus(claim)),
        )
        .reduce((sum, claim) => sum + getAmount(claim.AMOUNT), 0);

      setSummary({
        claims: totalClaims,
        totalAmount,
        approvedAmount,
        awaitingAmount,
      });

      setHasSearched(true);

      showSideAlert(
        `${mappedEmployees.length} team members loaded successfully.`,
        "success",
      );
    } catch (error: any) {
      console.error("Team Travel Expense Error:", error);

      setEmployees([]);
      resetSummary();
      setHasSearched(true);

      Swal.fire({
        icon: "error",
        title: "Unable to load report",
        text: getErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  }, [
    user?.Comp_Code,
    user?.EMPCODE,
    user?.branch,
    dateFrom,
    dateTo,
    selectedEmployee,
    apiHeaders,
    validateFilters,
    resetSummary,
  ]);

  // ====================================================
  // SELECT / DESELECT CLAIM
  // ====================================================

  const toggleClaimSelection = useCallback(
    (claim: TravelClaim, checked: boolean) => {
      const key = getClaimKey(claim);

      setSelectedClaims((previous) => {
        if (checked) {
          return previous.includes(key) ? previous : [...previous, key];
        }

        return previous.filter((item) => item !== key);
      });
    },
    [],
  );

  const selectedClaimRecords = useMemo(() => {
    const selectedSet = new Set(selectedClaims);

    const records = employees.flatMap((employee) =>
      employee.claims.filter((claim) => selectedSet.has(getClaimKey(claim))),
    );

    console.log("SELECTED CLAIM RECORDS:", records);

    return records;
  }, [employees, selectedClaims]);

  // ====================================================
  // APPROVE / REJECT API
  // ====================================================

  const handleApproveReject = async (action: "approve" | "reject") => {
    console.log("========== APPROVE / REJECT CLICKED ==========");
    console.log("ACTION:", action);
    console.log("SELECTED CLAIM KEYS:", selectedClaims);
    console.log("SELECTED CLAIM RECORDS:", selectedClaimRecords);

    try {
      const pendingClaims = selectedClaimRecords.filter((claim) =>
        isClaimPending(claim),
      );

      console.log("PENDING CLAIMS:", pendingClaims);

      if (pendingClaims.length === 0) {
        Swal.fire({
          icon: "warning",
          title: "No Pending Claims",
          text: "Please select at least one pending expense claim.",
        });
        return;
      }

      if (!remark.trim()) {
        showSideAlert("Please enter Remark.", "warning");
        return;
      }

      if (!user?.EMPCODE || !user?.Comp_Code) {
        showSideAlert("Approver / Company information missing.", "error");
        return;
      }

      const groupedClaims = new Map<
        string,
        {
          empCode: string;
          tranId: string;
          srNos: string[];
        }
      >();

      for (const claim of pendingClaims) {
        const empCode = getText(claim.EMP_CODE);

        const tranId = getText(claim.TRAN_ID, claim.Tran_Id, claim.CLAIM_ID);

        const srNo = getText(claim.SRNO, claim.SrNo, claim.SR_NO, claim.srno);

        console.log("CLAIM APPROVAL DATA:", {
          empCode,
          tranId,
          srNo,
          claim,
        });

        if (!empCode || !tranId || !srNo) {
          Swal.fire({
            icon: "error",
            title: "Missing Claim Information",
            text: `Employee Code: ${empCode || "Missing"}, Tran_Id: ${tranId || "Missing"}, SrNo: ${srNo || "Missing"}`,
          });
          return;
        }

        const groupKey = JSON.stringify([empCode, tranId]);

        if (!groupedClaims.has(groupKey)) {
          groupedClaims.set(groupKey, {
            empCode,
            tranId,
            srNos: [],
          });
        }

        const group = groupedClaims.get(groupKey)!;

        if (!group.srNos.includes(srNo)) {
          group.srNos.push(srNo);
        }
      }

      const confirmResult = await Swal.fire({
        title: action === "approve" ? "Approve expenses?" : "Reject expenses?",
        text: `You are about to ${action} ${pendingClaims.length} selected expense(s).`,
        icon: "question",
        showCancelButton: true,
        confirmButtonText:
          action === "approve" ? "Yes, Approve" : "Yes, Reject",
        cancelButtonText: "Cancel",
      });

      if (!confirmResult.isConfirmed) return;

      setApprovalLoading(true);

      const apiUrl = action === "approve" ? APPROVE_API : REJECT_API;

      const apiFullUrl = `${process.env.NEXT_PUBLIC_URL}${apiUrl}`;

      console.log("FINAL API URL:", apiFullUrl);

      for (const group of groupedClaims.values()) {
        const params = {
          EMPCODE: group.empCode,
          Appr_Code: String(user.EMPCODE),
          Tran_Id: group.tranId,
          SrNo: group.srNos.join(","),
          Remark: remark.trim(),
        };

        console.log("SENDING API REQUEST:", {
          url: apiFullUrl,
          params,
          headers: apiHeaders,
        });

        const response = await axios.get(apiFullUrl, {
          params,
          headers: apiHeaders,
        });

        console.log("API HTTP STATUS:", response.status);
        console.log("API RESPONSE:", response.data);

        if (response.data?.Status !== true) {
          throw new Error(
            response.data?.Message ||
              response.data?.message ||
              `Unable to ${action} expense.`,
          );
        }
      }

      await Swal.fire({
        icon: "success",
        title: "Success",
        text:
          action === "approve"
            ? "Expenses approved successfully."
            : "Expenses rejected successfully.",
      });

      setSelectedClaims([]);
      setRemark("");

      await fetchTeamExpenses();
    } catch (error: any) {
      console.error("APPROVE / REJECT ERROR:", error);
      console.error("ERROR RESPONSE:", error?.response?.data);
      console.error("ERROR STATUS:", error?.response?.status);
      console.error("ERROR URL:", error?.config?.url);
      console.error("ERROR PARAMS:", error?.config?.params);

      Swal.fire({
        icon: "error",
        title: `Unable to ${action} expense`,
        text:
          error?.response?.data?.Message ||
          error?.response?.data?.message ||
          error?.message ||
          "Something went wrong.",
      });
    } finally {
      setApprovalLoading(false);
    }
  };

  // ====================================================
  // INITIAL API CALLS
  // ====================================================

  useEffect(() => {
    if (user?.Comp_Code && user?.EMPCODE) {
      fetchEmployeeList();
    }
  }, [user?.Comp_Code, user?.EMPCODE, fetchEmployeeList]);

  useEffect(() => {
    if (
      selectedEmployee !== "ALL" &&
      user?.Comp_Code &&
      user?.EMPCODE &&
      user?.branch
    ) {
      fetchTeamExpenses();
    } else {
      setEmployees([]);
      resetSummary();
      setHasSearched(false);
      setExpandedRows([]);
      setSelectedClaims([]);
    }
  }, [
    selectedEmployee,
    user?.Comp_Code,
    user?.EMPCODE,
    user?.branch,
    fetchTeamExpenses,
    resetSummary,
  ]);

  // ====================================================
  // EMPLOYEE DROPDOWN OPTIONS
  // ====================================================

  const employeeOptions = useMemo(() => {
    return employeeList.length > 0
      ? employeeList
      : [{ value: "ALL", label: "All team members" }];
  }, [employeeList]);

  // ====================================================
  // SEARCH FILTER
  // ====================================================

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return employees;

    return employees.filter((employee) => {
      return (
        employee.EMP_NAME.toLowerCase().includes(query) ||
        employee.EMP_CODE.toLowerCase().includes(query) ||
        employee.DESIGNATION.toLowerCase().includes(query)
      );
    });
  }, [employees, search]);

  // ====================================================
  // EMPLOYEE DATATABLE COLUMNS
  // ====================================================

  const employeeColumns = useMemo<any[]>(
    () => [
      {
        Header: "Sr No.",
        accessor: "EMP_CODE",
        width: 90,
        Cell: ({ row }: any) => {
          const employee = row.original;
          const isExpanded = expandedRows.includes(employee.EMP_CODE);

          return (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(event: React.MouseEvent) => {
                  event.stopPropagation();
                  toggleRow(employee.EMP_CODE);
                }}
                className="rounded p-1 text-indigo-600 hover:bg-indigo-50"
                title={isExpanded ? "Collapse claims" : "View claims"}
              >
                {isExpanded ? (
                  <ChevronDown size={15} />
                ) : (
                  <ChevronRight size={15} />
                )}
              </button>

              <span>{row.index + 1}</span>
            </div>
          );
        },
      },
      {
        Header: "Employee",
        accessor: "EMP_NAME",
        minWidth: 200,
        Cell: ({ row }: any) => (
          <div>
            <div className="font-semibold text-[#172b45]">
              {row.original.EMP_NAME}
            </div>

            <div className="text-xs text-slate-500">
              {row.original.EMP_CODE}
              {row.original.DESIGNATION ? ` · ${row.original.DESIGNATION}` : ""}
            </div>
          </div>
        ),
      },
      {
        Header: "Total Claims",
        accessor: "TOTAL_CLAIMS",
        width: 120,
      },
      {
        Header: "Approved",
        accessor: "APPROVED",
        width: 110,
        Cell: ({ value }: any) => (
          <span className="font-semibold text-green-700">{value}</span>
        ),
      },
      {
        Header: "Total Amount",
        accessor: "TOTAL_AMOUNT",
        width: 150,
        Cell: ({ value }: any) => (
          <span className="font-bold text-[#172b45]">
            {formatAmount(value)}
          </span>
        ),
      },
      {
        Header: "Approved Amount",
        accessor: "APPROVED_AMOUNT",
        width: 160,
        Cell: ({ value }: any) => (
          <span className="font-semibold text-green-700">
            {formatAmount(value)}
          </span>
        ),
      },
      {
        Header: "Pending At",
        accessor: "PENDING_AT",
        minWidth: 180,
        Cell: ({ value }: any) =>
          value === "None pending" ? (
            <span className="text-xs text-slate-500">None pending</span>
          ) : (
            <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
              {value}
            </span>
          ),
      },
    ],
    [expandedRows, toggleRow],
  );

  // ====================================================
  // CLAIM DATATABLE COLUMNS
  // ====================================================

  const claimColumns = useMemo<any[]>(
    () => [
      // {
      //   Header: "Select",
      //   accessor: "SRNO",
      //   minWidth: 75,
      //   Cell: ({ row }: any) => {
      //     const claim: TravelClaim = row.original;
      //     const key = getClaimKey(claim);
      //     const pending = isClaimPending(claim);

      //     return (
      //       <input
      //         type="checkbox"
      //         checked={selectedClaims.includes(key)}
      //         disabled={!pending}
      //         onChange={(event) =>
      //           toggleClaimSelection(claim, event.target.checked)
      //         }
      //         className="h-4 w-4 cursor-pointer accent-indigo-600 disabled:cursor-not-allowed"
      //         title={pending ? "Select claim" : "Already processed"}
      //       />
      //     );
      //   },
      // },
      {
        Header: "Claim No.",
        accessor: "CLAIM_NO",
        minWidth: 120,
        Cell: ({ row }: any) => (
          <span className="font-semibold text-[#172b45]">
            {getText(
              row.original.CLAIM_NO,
              row.original.CLAIM_ID,
              row.original.UTD,
              row.original.TRAN_ID,
              "—",
            )}
          </span>
        ),
      },
      {
        Header: "Claim Date",
        accessor: "CLAIM_DATE",
        minWidth: 120,
        Cell: ({ value }: any) => (
          <span className="text-slate-600">{formatDate(value)}</span>
        ),
      },
      {
        Header: "Travel From",
        accessor: "FROM_DATE",
        minWidth: 120,
        Cell: ({ value }: any) => formatDate(value),
      },
      {
        Header: "Travel To",
        accessor: "TO_DATE",
        minWidth: 120,
        Cell: ({ value }: any) => formatDate(value),
      },
      {
        Header: "Purpose",
        accessor: "PURPOSE",
        minWidth: 180,
        Cell: ({ value }: any) => (
          <span className="text-slate-600">{getText(value, "—")}</span>
        ),
      },
      {
        Header: "Amount",
        accessor: "AMOUNT",
        minWidth: 130,
        Cell: ({ value }: any) => (
          <span className="font-semibold text-[#172b45]">
            {formatAmount(getAmount(value))}
          </span>
        ),
      },
      {
        Header: "Approved Amount",
        accessor: "APPROVED_AMOUNT",
        minWidth: 150,
        Cell: ({ value }: any) => (
          <span className="font-semibold text-green-700">
            {formatAmount(getAmount(value))}
          </span>
        ),
      },
      {
        Header: "Status",
        accessor: "STATUS",
        minWidth: 120,
        Cell: ({ value }: any) => renderStatus(getText(value, "Pending")),
      },
      {
        Header: "Pending At",
        accessor: "PENDING_AT",
        minWidth: 150,
        Cell: ({ value }: any) => (
          <span className="text-[11px] text-slate-600">
            {getText(value, "Pending")}
          </span>
        ),
      },
    ],
    [renderStatus, selectedClaims, toggleClaimSelection],
  );

  // ====================================================
  // RENDER
  // ====================================================

  // ====================================================
  // RENDER
  // ====================================================

  return (
    <div className="min-h-screen min-w-0 bg-[#f7f9fc] p-3 text-slate-900 transition-colors dark:bg-[#0f172a] dark:text-slate-100 sm:p-5 lg:p-6">
      <HashloaderComponent
        isLoading={loading || employeeLoading || approvalLoading}
      />

      <div className="mx-auto max-w-[1800px] space-y-4">
        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold leading-tight text-[#152b4b] dark:text-white sm:text-[24px]">
              Team Travel Expense
            </h1>

            <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
              Claims raised by your team in the selected period. Open a row to
              see each claim and where it is waiting.
            </p>
          </div>
        </div>

        {/* FILTER SECTION */}

        <div className="rounded-xl border border-[#e1e7ef] bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[205px_205px_minmax(220px,1fr)_auto]">
            {/* DATE FROM */}

            <div className="min-w-0">
              <Einput
                name="dateFrom"
                title="Date from"
                type="date"
                value={dateFrom}
                handleInputChange={(name: string, value: string) =>
                  setDateFrom(value)
                }
                className="h-[41px] w-full"
              />
            </div>

            {/* DATE TO */}

            <div className="min-w-0">
              <Einput
                name="dateTo"
                title="Date to"
                type="date"
                value={dateTo}
                handleInputChange={(name: string, value: string) =>
                  setDateTo(value)
                }
                className="h-[41px] w-full"
              />
            </div>

            {/* EMPLOYEE ESELECT */}

            <div className="min-w-0">
              <Eselect
                title="Employee"
                name="EMP_CODE"
                option={employeeOptions}
                initialValue={selectedEmployee}
                handleInputChange={(_: string, value: string) => {
                  setSelectedEmployee(value || "ALL");
                }}
                className="w-full h-[41px]"
              />
            </div>

            {/* SHOW BUTTON */}

            <div className="flex items-end">
              <AButton
                type="button"
                onClick={fetchTeamExpenses}
                disabled={loading}
                className="inline-flex h-[41px] w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-7 text-[13px] font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <Search size={15} />
                Show
              </AButton>
            </div>
          </div>

          <div className="mt-3 text-right text-[12px] text-slate-500 dark:text-slate-400">
            Showing {formatDate(dateFrom)} to {formatDate(dateTo)}
          </div>
        </div>

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {/* CLAIMS RAISED */}

          <div className="rounded-xl border border-[#e1e7ef] bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-[12px] font-semibold text-slate-500 dark:text-slate-300">
              <span className="h-2 w-2 rounded-full bg-indigo-600" />
              Claims raised
            </div>

            <div className="mt-2 text-[25px] font-bold leading-none text-[#172b45] dark:text-white">
              {summary.claims}
            </div>
          </div>

          {/* TOTAL AMOUNT */}

          <div className="rounded-xl border border-[#e1e7ef] bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-[12px] font-semibold text-slate-500 dark:text-slate-300">
              <span className="h-2 w-2 rounded-full bg-indigo-200" />
              Total amount
            </div>

            <div className="mt-2 text-[25px] font-bold leading-none text-[#172b45] dark:text-white">
              {formatAmount(summary.totalAmount)}
            </div>
          </div>

          {/* APPROVED AMOUNT */}

          <div className="rounded-xl border border-[#e1e7ef] bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-[12px] font-semibold text-slate-500 dark:text-slate-300">
              <span className="h-2 w-2 rounded-full bg-green-600" />
              Approved amount
            </div>

            <div className="mt-2 text-[25px] font-bold leading-none text-[#172b45] dark:text-white">
              {formatAmount(summary.approvedAmount)}
            </div>
          </div>

          {/* AWAITING APPROVAL */}

          <div className="rounded-xl border border-[#e1e7ef] bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-2 text-[12px] font-semibold text-slate-500 dark:text-slate-300">
              <span className="h-2 w-2 rounded-full bg-amber-600" />
              Awaiting approval
            </div>

            <div className="mt-2 text-[25px] font-bold leading-none text-[#172b45] dark:text-white">
              {formatAmount(summary.awaitingAmount)}
            </div>
          </div>
        </div>

        {/* TEAM MEMBERS TABLE */}

        <div className="min-w-0 overflow-hidden rounded-xl border border-[#e1e7ef] bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
          {/* TABLE TOOLBAR */}

          <div className="flex flex-col gap-3 border-b border-slate-200 p-3.5 dark:border-slate-700 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-indigo-600" />

              <p className="text-[13px] font-semibold text-[#172b45] dark:text-white">
                {filteredEmployees.length} team members
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedClaims.length > 0 && (
                <span className="text-[12px] font-semibold text-indigo-700 dark:text-indigo-400">
                  {selectedClaims.length} selected
                </span>
              )}

              <AButton
                type="button"
                disabled={selectedClaims.length === 0 || approvalLoading}
                onClick={() => handleApproveReject("approve")}
                className="disabled:cursor-not-allowed disabled:opacity-50"
              >
                Approve
              </AButton>

              <AButton
                type="button"
                onClick={() => handleApproveReject("reject")}
                disabled={selectedClaims.length === 0 || approvalLoading}
                className="rounded-lg bg-red-600 px-4 py-2 text-[12px] font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Reject
              </AButton>
            </div>
          </div>

          {/* REMARK FIELD */}

          {selectedClaims.length > 0 && (
            <div className="border-b border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-900">
              <label className="mb-1.5 block text-[12px] font-semibold text-slate-700 dark:text-slate-200">
                Remark
              </label>

              <textarea
                value={remark}
                onChange={(event) => setRemark(event.target.value)}
                rows={2}
                placeholder="Enter approval / rejection remark..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-400"
              />
            </div>
          )}

          {/* MAIN EMPLOYEE DATATABLE */}

          {hasSearched ? (
            filteredEmployees.length > 0 ? (
              <div className="w-full overflow-x-auto p-3">
                <DataTable
                  columns={employeeColumns}
                  data={filteredEmployees}
                  showTopSearch={true}
                  showExcelExport={true}
                  showColumnFilters={true}
                  showPageSizeInFooter={true}
                />
              </div>
            ) : (
              <div className="flex min-h-[260px] flex-col items-center justify-center px-4 text-center">
                <Search
                  size={25}
                  className="text-slate-400 dark:text-slate-500"
                />

                <h3 className="mt-3 text-[14px] font-semibold text-[#172b45] dark:text-white">
                  No records found
                </h3>

                <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
                  No team travel claims available for the selected period.
                </p>
              </div>
            )
          ) : (
            <div className="flex min-h-[260px] flex-col items-center justify-center px-4 text-center">
              <FileSpreadsheet
                size={28}
                className="text-slate-400 dark:text-slate-500"
              />

              <h3 className="mt-3 text-[14px] font-semibold text-[#172b45] dark:text-white">
                Team travel expense
              </h3>

              <p className="mt-1 max-w-[400px] text-[12px] text-slate-500 dark:text-slate-400">
                Select the date range and employee, then click Show to view team
                travel claims.
              </p>
            </div>
          )}

          {/* EXPANDED EMPLOYEE CLAIM TABLES */}

          {hasSearched &&
            filteredEmployees
              .filter((employee) => expandedRows.includes(employee.EMP_CODE))
              .map((employee) => (
                <div
                  key={employee.EMP_CODE}
                  className="border-t border-slate-200 bg-[#f8fafc] p-3 dark:border-slate-700 dark:bg-slate-900 sm:p-4"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[13px] font-semibold text-[#172b45] dark:text-white">
                        Travel claims - {employee.EMP_NAME}
                      </p>

                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {employee.EMP_CODE} · {employee.claims.length} claim(s)
                      </p>
                    </div>

                    <AButton
                      type="button"
                      onClick={() => toggleRow(employee.EMP_CODE)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    >
                      <ChevronDown size={14} />
                      Close
                    </AButton>
                  </div>

                  {employee.claims.length > 0 ? (
                    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-800">
                      <DataTable
                        columns={claimColumns}
                        data={employee.claims}
                        check={true}
                        selectValue="ROW_KEY"
                        setsellectedrowdata={(rows: any[]) => {
                          console.log("DATATABLE SELECTED ROWS:", rows);

                          const selectedKeys = (Array.isArray(rows) ? rows : [])
                            .map((row: any) => {
                              // DataTable alag-alag row formats return kar sakta hai
                              const rowData =
                                row?.rowData ?? row?.original ?? row;

                              // Agar direct ROW_KEY mila hai
                              const directKey = getText(
                                rowData?.ROW_KEY,
                                typeof row === "string" ? row : "",
                              );

                              if (directKey) return directKey;

                              // Employee claims mein matching record find karein
                              const matchingClaim = employee.claims.find(
                                (claim) =>
                                  getText(claim.ROW_KEY) ===
                                  getText(rowData?.ROW_KEY),
                              );

                              return matchingClaim
                                ? getClaimKey(matchingClaim)
                                : "";
                            })
                            .filter(Boolean);

                          console.log("DATATABLE SELECTED KEYS:", selectedKeys);

                          setSelectedClaims((previous) => {
                            const currentEmployeeKeys = employee.claims.map(
                              (claim) => getClaimKey(claim),
                            );

                            const otherEmployeeSelections = previous.filter(
                              (key) => !currentEmployeeKeys.includes(key),
                            );

                            return [
                              ...new Set([
                                ...otherEmployeeSelections,
                                ...selectedKeys,
                              ]),
                            ];
                          });
                        }}
                      />
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-[12px] text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                      No claim details found.
                    </div>
                  )}
                </div>
              ))}

          {/* TABLE FOOTER */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-700">
            <p className="text-[12px] text-slate-500 dark:text-slate-400">
              {filteredEmployees.length > 0
                ? `Showing ${filteredEmployees.length} team members`
                : "No team members"}
            </p>

            <p className="text-[12px] text-slate-500 dark:text-slate-400">
              {hasSearched ? "Employee report" : "Waiting for search"}
              {" · "}
              {filteredEmployees.length} items
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
