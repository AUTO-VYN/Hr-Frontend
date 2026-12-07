"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { Download, RotateCcw } from "lucide-react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import Swal from "sweetalert2";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useToast } from "@/app/hooks/useToast";
import Toast from "@/components/ui/Toast";
import AButton from "@/components/atoms/Button";
import Eselect from "@/components/atoms/Eselect";
import Einput from "@/components/atoms/Einput";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";

interface AdvanceDtl {
  INO: number | null;
  INST_DATE: string;
  INST_DATE1?: string;
  INST_AMT: number | null;
  REM_BAL: number | null;
  PYMT_RECVD: number | null;
  PYMT_REC_DATE: string | null;
  CREATED_BY: string;
}

interface AdvanceMst {
  user_code: string | null;
  LOC_CODE?: string | null;
  TRAN_TYPE: string | null;
  REQ_AMOUNT: number | null;
  SANC_AMOUNT: number | null;
  TENURE_MONTH: number | null;
  REPAYMENT_START_DATE: string | null;
  OnBehalfEmpCode: string | null;
  MobileNo: string | null;
  Designation: string | null;
  Emp_Location: string | null;
  Reason: string | null;
}

interface LoanData {
  AdvanceMst: AdvanceMst;
  AdvanceDtl: AdvanceDtl[];
}

export default function LoanAdvanceRequestPage() {
  const user = useCurrentUser();
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);
  const { toast, hideToast } = useToast();

  // Basic States
  const [name, setName] = useState<"Loan" | "Advance">("Loan");
  const [gross, setGross] = useState(0);
  const [aprname, setaprname] = useState({
    apr1name: "",
    apr2name: "",
    apr3name: "",
  });

  const [Empcode, setEmpcode] = useState<any[]>([]);
  const [tabledata, setTabledata] = useState<AdvanceDtl[]>([]);
  const [tabledata1, setTabledata1] = useState<any[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: boolean }>({});
  const [isClicked, setIsClicked] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Compute Default Repayment Date (Last day of current month)
  const defaultLastDate = useMemo(() => {
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const yyyy = lastDay.getFullYear();
    const mm = String(lastDay.getMonth() + 1).padStart(2, "0");
    const dd = String(lastDay.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  const todayFormatted = useMemo(() => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }, []);

  // Main Form Data State
  const [data, setData] = useState<LoanData>({
    AdvanceMst: {
      user_code: user?.id || null,
      LOC_CODE: user?.branch || null,
      TRAN_TYPE: "Loan",
      TENURE_MONTH: 3,
      REPAYMENT_START_DATE: defaultLastDate,
      REQ_AMOUNT: null,
      OnBehalfEmpCode: null,
      MobileNo: null,
      Designation: null,
      Emp_Location: null,
      Reason: null,
      SANC_AMOUNT: null,
    },
    AdvanceDtl: [],
  });

  // Fetch all employees for dropdown
  useEffect(() => {
    const fetchAllEmployees = async () => {
      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/employee/all`,
          {},
          {
            headers: {
              compcode: user?.Comp_Code,
              name: user?.name,
            },
          }
        );
        setEmpcode(response.data?.data || []);
      } catch (err) {
        console.error("Error fetching employees:", err);
      }
    };

    if (user?.Comp_Code) {
      fetchAllEmployees();
    }
  }, [user?.Comp_Code, user?.name]);

  // Transform employees list for Eselect
  const employeeOptions = useMemo(() => {
    return (Empcode || []).map((emp: any) => {
      const code = String(emp.EMPCODE || emp.empcode || emp.value || emp.id || "").trim();
      let empName = String(emp.EMPNAME || emp.EMPLOYEENAME || emp.empname || emp.name || emp.label || "").trim();
      if (code && empName.startsWith(code)) {
        empName = empName.slice(code.length).replace(/^[-·\s]+/, "").trim();
      }
      return {
        value: code,
        label: code && empName ? `${code} · ${empName}` : String(empName || code),
      };
    });
  }, [Empcode]);

  // Selected employee label for header
  const selectedEmpLabel = useMemo(() => {
    if (!data.AdvanceMst.OnBehalfEmpCode) return "";
    const found = employeeOptions.find((e) => e.value === data.AdvanceMst.OnBehalfEmpCode);
    return found ? found.label.split("·")[1]?.trim() || found.label : data.AdvanceMst.OnBehalfEmpCode;
  }, [data.AdvanceMst.OnBehalfEmpCode, employeeOptions]);

  // Auto-fetch employee details when employee changes
  useEffect(() => {
    const fetchEmpProfile = async () => {
      if (!data.AdvanceMst.OnBehalfEmpCode) return;
      setIsClicked(true);
      try {
        const result = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/Asset/EmployeeData`,
          {
            EmpCode: data.AdvanceMst.OnBehalfEmpCode,
          },
          {
            headers: {
              compcode: user?.Comp_Code,
              name: user?.name,
              token: user?.email,
            },
          }
        );

        const res1 = result.data?.res1 || {};
        setData((prev) => ({
          ...prev,
          AdvanceMst: {
            ...prev.AdvanceMst,
            MobileNo: res1.mobile_no || res1.MobileNo || null,
            Designation: res1.EMPLOYEEDESIGNATION || res1.Designation || null,
            Emp_Location: res1.EMPLOCATION || res1.Emp_Location || null,
          },
        }));
      } catch (err) {
        console.error("Error fetching employee profile:", err);
      } finally {
        setIsClicked(false);
      }
    };

    fetchEmpProfile();
  }, [data.AdvanceMst.OnBehalfEmpCode, user?.Comp_Code, user?.email, user?.name]);

  // Fetch Loan Requests History and Approver Names
  const fetchLoanRequestHistory = async () => {
    if (!data.AdvanceMst.OnBehalfEmpCode) return;
    const activeUser = userRef.current || user;
    setIsClicked(true);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_URL_LOCAL}/AdvDeduction/LoanRequest`,
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
          params: {
            user_code: activeUser?.id,
            Empcode: data.AdvanceMst.OnBehalfEmpCode,
          },
        }
      );

      setTabledata1(response?.data?.allreq || []);
      setaprname({
        apr1name: response?.data?.rep1 || "",
        apr2name: response?.data?.rep2 || "",
        apr3name: response?.data?.rep3 || "",
      });
      setGross(response?.data?.gross_salary || 0);
    } catch (error: any) {
      console.error("Error fetching loan request data:", error);
      const backendMsg =
        error?.response?.data?.message ||
        error?.response?.data?.Message ||
        (typeof error?.response?.data === "string" ? error.response.data : "");
      if (backendMsg) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: backendMsg,
        });
      }
    } finally {
      setIsClicked(false);
    }
  };

  useEffect(() => {
    if (data.AdvanceMst.OnBehalfEmpCode) {
      fetchLoanRequestHistory();
    }
  }, [data.AdvanceMst.OnBehalfEmpCode, user?.Comp_Code, user?.id, user?.name]);

  // Calculation helpers
  function calculateDates(year: number, monthStart: number) {
    const fiscalYearstart = parseInt(String(monthStart)) >= 1 ? year : year + 1;
    const fiscalYearend = parseInt(String(monthStart)) >= 1 ? year : year + 1;
    const endDate = new Date(fiscalYearend, parseInt(String(monthStart)), 1);
    return endDate.toISOString().slice(0, 10);
  }

  function calculateEMI(months: number, amount: number, repaymentStartDate: string, Created_by: string) {
    amount = Number(amount);
    months = Number(months);
    if (!amount || !months || months <= 0 || !repaymentStartDate) return [];

    const baseEmi = Math.floor(amount / months);
    const remainder = amount % months;

    let remainingBalance = amount;
    let month = Number(repaymentStartDate.slice(5, 7));
    let year = Number(repaymentStartDate.slice(0, 4));

    const installmentDetails: AdvanceDtl[] = [];

    for (let i = 1; i <= months; i++) {
      const emiAmount = i === months ? baseEmi + remainder : baseEmi;
      remainingBalance -= emiAmount;

      const lastDayOfMonth1 = calculateDates(year, month);

      if (month === 12) {
        month = 1;
        year++;
      } else {
        month++;
      }

      installmentDetails.push({
        INO: i,
        INST_DATE: new Date(lastDayOfMonth1).toISOString(),
        INST_DATE1: new Date(lastDayOfMonth1).toLocaleDateString(),
        INST_AMT: emiAmount,
        REM_BAL: Math.max(remainingBalance, 0),
        PYMT_RECVD: 0,
        PYMT_REC_DATE: null,
        CREATED_BY: Created_by,
      });
    }

    return installmentDetails;
  }

  // Input Handlers
  const handleInputChange = (field: string, value: any) => {
    setData((prev) => ({
      ...prev,
      AdvanceMst: {
        ...prev.AdvanceMst,
        [field]: value,
      },
      ...(field === "REQ_AMOUNT" || field === "TENURE_MONTH" || field === "REPAYMENT_START_DATE"
        ? { AdvanceDtl: [] }
        : {}),
    }));

    if (field === "REQ_AMOUNT" || field === "TENURE_MONTH" || field === "REPAYMENT_START_DATE") {
      setTabledata([]);
    }
  };

  const showTabledata = () => {
    console.log(data, "data");
    const months = data.AdvanceMst.TENURE_MONTH;
    const amount = data.AdvanceMst.REQ_AMOUNT;
    const repaymentStartDate = data.AdvanceMst.REPAYMENT_START_DATE;

    if (!amount || Number(amount) <= 0) {
      toast({
        title: "Please fill Requested amount",
        variant: "destructive",
      });
      return;
    }

    if (!months || Number(months) <= 0) {
      toast({
        title: "Please fill Tenure (months)",
        variant: "destructive",
      });
      return;
    }

    if (!repaymentStartDate) {
      toast({
        title: "Please fill Repayment start date",
        variant: "destructive",
      });
      return;
    }

    const installmentDetails = calculateEMI(
      Number(months),
      Number(amount),
      repaymentStartDate || defaultLastDate,
      user?.name || ""
    );

    setTabledata(installmentDetails);
    setData((prevData) => ({
      ...prevData,
      AdvanceMst: {
        ...prevData.AdvanceMst,
        TRAN_TYPE: name,
      },
      AdvanceDtl: installmentDetails,
    }));
  };

  const validateMobile = (value: any) => {
    const regex = /^[0-9]{10}$/;
    return regex.test(String(value || "").trim());
  };

  const handleMobileChange = (field: string, value: any) => {
    setData((prev) => ({
      ...prev,
      AdvanceMst: {
        ...prev.AdvanceMst,
        [field]: value,
      },
    }));

    const isValid = validateMobile(value);
    setErrors((prev) => ({
      ...prev,
      MobileNo: value ? !isValid : false,
    }));
  };

  // Toggle Loan vs Advance
  const handleTypeChange = (selectedType: "Loan" | "Advance") => {
    setName(selectedType);
    setData((prev) => ({
      ...prev,
      AdvanceMst: {
        ...prev.AdvanceMst,
        TRAN_TYPE: selectedType,
      },
    }));
  };

  // Cancel / Delete a request
  const handleCancleButtonClick = async (UTD: any) => {
    const activeUser = userRef.current || user;
    const branches = Array.isArray(activeUser?.branch)
      ? activeUser.branch
      : typeof activeUser?.branch === "string"
      ? activeUser.branch.split(",")
      : [];

    if (branches.length > 1) {
      toast({
        title: "Please Select single branch and refresh ",
        variant: "destructive",
      });
      return;
    }

    setIsClicked(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL_LOCAL}/AdvDeduction/canclerequest`,
        { UTD },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      const successMsg =
        response?.data?.message ||
        response?.data?.Message ||
        (typeof response?.data === "string" && response.data !== "done"
          ? response.data
          : "Request Cancelled Successfully");
      Swal.fire({
        icon: "success",
        title: "Success",
        text: successMsg,
      });
      await fetchLoanRequestHistory();
    } catch (err: any) {
      const backendMsg =
        err?.response?.data?.message ||
        err?.response?.data?.Message ||
        (typeof err?.response?.data === "string" ? err.response.data : "") ||
        "Failed to cancel request";
      Swal.fire({
        icon: "error",
        title: "Error",
        text: backendMsg,
      });
    } finally {
      setIsClicked(false);
    }
  };

  // Save / Generate Request
  const handleSave = async () => {
    const branches = Array.isArray(user?.branch)
      ? user.branch
      : typeof user?.branch === "string"
      ? user.branch.split(",")
      : [];

    if (branches.length > 1) {
      toast({
        title: "Please Select single branch and refresh ",
        variant: "destructive",
      });
      return;
    }

    if (!data.AdvanceMst.OnBehalfEmpCode) {
      toast({
        title: "Please fill Employee",
        variant: "destructive",
      });
      return;
    }

    if (data.AdvanceMst.MobileNo && !validateMobile(data.AdvanceMst.MobileNo)) {
      toast({
        title: "Invalid mobile Number",
        variant: "destructive",
      });
      return;
    }

    if (data.AdvanceMst.REQ_AMOUNT == null || Number(data.AdvanceMst.REQ_AMOUNT) <= 0) {
      toast({
        title: "Please fill Requested amount",
        variant: "destructive",
      });
      return;
    }

    if (!data.AdvanceMst.TENURE_MONTH || Number(data.AdvanceMst.TENURE_MONTH) <= 0) {
      toast({
        title: "Please fill Tenure (months)",
        variant: "destructive",
      });
      return;
    }

    if (!data.AdvanceMst.REPAYMENT_START_DATE) {
      toast({
        title: "Please fill Repayment start date",
        variant: "destructive",
      });
      return;
    }

    if (!data.AdvanceMst.Reason || !data.AdvanceMst.Reason.trim()) {
      toast({
        title: "Please fill Reason",
        variant: "destructive",
      });
      return;
    }

    if (!data.AdvanceDtl || data.AdvanceDtl.length < 1) {
      toast({
        title: `Please click on Show ${name} Calculation`,
        variant: "destructive",
      });
      return;
    }

    const payload = {
      ...data,
      AdvanceMst: {
        ...data.AdvanceMst,
        user_code: user?.id,
        LOC_CODE: user?.branch,
        TRAN_TYPE: name,
      },
      AdvanceDtl: data.AdvanceDtl,
    };

    setIsSaving(true);
    setIsClicked(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL_LOCAL}/AdvDeduction/saveadvLoanDed`,
        payload,
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      const successMsg =
        response?.data?.message ||
        response?.data?.Message ||
        (typeof response?.data === "string" && response.data !== "done"
          ? response.data
          : "Request Raised Successfully");
      Swal.fire({
        icon: "success",
        title: "Success",
        text: successMsg,
      });

      // Reset form fields
      setTabledata([]);
      setData({
        AdvanceMst: {
          user_code: user?.id,
          LOC_CODE: user?.branch,
          TRAN_TYPE: name,
          TENURE_MONTH: 3,
          REPAYMENT_START_DATE: defaultLastDate,
          REQ_AMOUNT: null,
          OnBehalfEmpCode: data.AdvanceMst.OnBehalfEmpCode,
          MobileNo: data.AdvanceMst.MobileNo,
          Designation: data.AdvanceMst.Designation,
          Emp_Location: data.AdvanceMst.Emp_Location,
          Reason: null,
          SANC_AMOUNT: null,
        },
        AdvanceDtl: [],
      });

      await fetchLoanRequestHistory();
    } catch (err: any) {
      console.error("Save error:", err);
      const backendMsg =
        err?.response?.data?.message ||
        err?.response?.data?.Message ||
        (typeof err?.response?.data === "string" ? err.response.data : "") ||
        "Failed to save request";
      Swal.fire({
        icon: "error",
        title: "Error",
        text: backendMsg,
      });
      setTabledata([]);
    } finally {
      setIsSaving(false);
      setIsClicked(false);
    }
  };

  // Clear Form
  const handleClearForm = () => {
    setData({
      AdvanceMst: {
        user_code: user?.id,
        LOC_CODE: user?.branch,
        TRAN_TYPE: "Loan",
        TENURE_MONTH: 3,
        REPAYMENT_START_DATE: defaultLastDate,
        REQ_AMOUNT: null,
        OnBehalfEmpCode: null,
        MobileNo: null,
        Designation: null,
        Emp_Location: null,
        Reason: null,
        SANC_AMOUNT: null,
      },
      AdvanceDtl: [],
    });
    setTabledata([]);
    setTabledata1([]);
    setaprname({ apr1name: "", apr2name: "", apr3name: "" });
    setGross(0);
    setErrors({});
  };

  // Export Repayment Schedule to Excel
  const handleExportSchedule = async () => {
    if (tabledata.length === 0) {
      toast({ title: "No schedule data to export", variant: "default" });
      return;
    }
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(`${name} Calculation`);
    sheet.columns = [
      { header: "Sr No", key: "INO", width: 10 },
      { header: "Date", key: "date", width: 18 },
      { header: "Amount (₹)", key: "amount", width: 16 },
    ];

    const hRow = sheet.getRow(1);
    hRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
    hRow.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF4F46E5" } };

    tabledata.forEach((item) => {
      sheet.addRow({
        INO: item.INO,
        date: item.INST_DATE ? new Date(item.INST_DATE).toLocaleDateString() : "",
        amount: item.INST_AMT,
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `${name}_Calculation_${data.AdvanceMst.OnBehalfEmpCode || "Employee"}.xlsx`);
  };

  // Total Outstanding calculation for right card
  const totalOutstanding = useMemo(() => {
    return (tabledata1 || []).reduce((acc: number, curr: any) => {
      return acc + (Number(curr.REQ_AMOUNT) || 0);
    }, 0);
  }, [tabledata1]);

  // Table 1 Columns: Repayment Schedule / Calculation (Old UI exact match: Sr No, Date, Amount)
  const scheduleColumns = useMemo(
    () => [
      {
        Header: "Sr No",
        accessor: "INO",
        Cell: ({ value }: any) => <span className="font-semibold text-slate-700 dark:text-slate-300">{value}</span>,
      },
      {
        Header: "Date",
        accessor: "INST_DATE",
        Cell: ({ value }: any) => {
          if (!value) return "—";
          const date = new Date(value);
          if (isNaN(date.getTime())) return "—";
          const day = String(date.getDate()).padStart(2, "0");
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const year = date.getFullYear();
          return <span>{`${day}-${month}-${year}`}</span>;
        },
      },
      {
        Header: "Amount",
        accessor: "INST_AMT",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-900 dark:text-white">
            ₹{Number(value || 0).toLocaleString("en-IN")}
          </span>
        ),
      },
    ],
    []
  );

  // Table 2 Columns: Requests History (Old UI exact match: DATE, REQ AMOUNT, SANC AMOUNT, Status, Action)
  const requestHistoryColumns = useMemo(
    () => [
      {
        Header: "DATE",
        accessor: "REQUEST_DATE",
        Cell: ({ value }: any) => {
          if (!value) return "—";
          const date = new Date(value);
          if (isNaN(date.getTime())) return "—";
          const day = String(date.getDate()).padStart(2, "0");
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const year = date.getFullYear();
          return <span>{`${day}-${month}-${year}`}</span>;
        },
      },
      {
        Header: "REQ AMOUNT",
        accessor: "REQ_AMOUNT",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-900 dark:text-white">
            ₹{Number(value || 0).toLocaleString("en-IN")}
          </span>
        ),
      },
      {
        Header: "SANC AMOUNT",
        accessor: "SANC_AMOUNT",
        Cell: ({ value }: any) => {
          const num = Number(value || 0);
          return num > 0 ? (
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              ₹{num.toLocaleString("en-IN")}
            </span>
          ) : (
            <span className="text-slate-400">—</span>
          );
        },
      },
      {
        Header: "Status",
        accessor: "Status",
        Cell: ({ value }: any) => {
          const statusStr = String(value || "Pending");
          const isPending = statusStr.toLowerCase().includes("pending");
          const isApproved = statusStr.toLowerCase().includes("approv");
          const isRejected = statusStr.toLowerCase().includes("reject") || statusStr.toLowerCase().includes("canc");

          return (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                isApproved
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                  : isRejected
                  ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                  : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
              }`}
            >
              {statusStr}
            </span>
          );
        },
      },
      {
        Header: "Action",
        accessor: "Action",
        Cell: ({ row }: any) => {
          const { UTD, Status } = row.original;
          if (Status === "Pending at Approver 1") {
            return (
              <button
                type="button"
                className="uppercase text-xs bg-rose-600 hover:bg-rose-700 text-white font-semibold py-1 px-3 rounded shadow-xs transition-colors cursor-pointer"
                onClick={() => handleCancleButtonClick(UTD)}
              >
                delete
              </button>
            );
          }
          return null;
        },
      },
    ],
    [user?.Comp_Code, user?.name, user?.branch, user?.id]
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Loan & advance request
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 max-w-2xl">
            Raise a request for yourself or on behalf of an employee. The repayment schedule updates as you type.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto shrink-0 sm:self-start lg:self-auto">
          <AButton
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClearForm}
            className="w-full sm:w-auto !h-11 sm:!h-12 !px-3.5 sm:!px-4 !text-sm sm:!text-md !rounded-lg justify-center"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1.5 shrink-0" />
            <span className="whitespace-nowrap">Clear form</span>
          </AButton>

          <AButton
            type="button"
            variant="primary"
            size="sm"
            loading={isSaving}
            onClick={handleSave}
            className="w-full sm:w-auto !h-11 sm:!h-12 !px-4 sm:!px-5 !text-sm sm:!text-md !rounded-lg justify-center !bg-[#4338CA] hover:!bg-[#3730a3]"
          >
            <span className="whitespace-nowrap">Generate request</span>
          </AButton>
        </div>
      </div>

        {/* Section 1: Request on behalf of */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3.5">
          <div className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
            Request on behalf of
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Employee Dropdown using Eselect */}
            <div>
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Employee <span className="text-red-500">*</span>
              </label>
              <Eselect
                name="OnBehalfEmpCode"
                option={employeeOptions}
                initialValue={data.AdvanceMst.OnBehalfEmpCode}
                handleInputChange={(name, val) => handleInputChange(name, val)}
                placeholder="Select employee"
                className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
              />
            </div>

            {/* Mobile No using Einput */}
            <div>
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Mobile no.
              </label>
              <Einput
                name="MobileNo"
                type="text"
                maxLength={10}
                placeholder="10-digit mobile"
                value={data.AdvanceMst.MobileNo || ""}
                handleInputChange={handleMobileChange}
                errorMessage={errors.MobileNo ? "Invalid 10-digit Number" : undefined}
                className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
              />
            </div>

            {/* Designation using Einput */}
            <div>
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Designation
              </label>
              <Einput
                name="Designation"
                type="text"
                readOnly
                placeholder="Auto-filled"
                value={data.AdvanceMst.Designation || ""}
                className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md !bg-slate-50/70 dark:!bg-slate-800/40 cursor-default"
              />
            </div>

            {/* Employee location using Einput */}
            <div>
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Employee location
              </label>
              <Einput
                name="Emp_Location"
                type="text"
                readOnly
                placeholder="Auto-filled"
                value={data.AdvanceMst.Emp_Location || ""}
                className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md !bg-slate-50/70 dark:!bg-slate-800/40 cursor-default"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Request details */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800 gap-2">
            <div className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white whitespace-nowrap">
              Request details
            </div>

            {/* Loan vs Advance Toggle Segment */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 shrink-0">
              <button
                type="button"
                onClick={() => handleTypeChange("Loan")}
                className={`px-2.5 sm:px-3.5 py-1 rounded-md text-sm sm:text-md font-semibold transition-all cursor-pointer ${
                  name === "Loan"
                    ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                Loan
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange("Advance")}
                className={`px-2.5 sm:px-3.5 py-1 rounded-md text-sm sm:text-md font-semibold transition-all cursor-pointer ${
                  name === "Advance"
                    ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                Advance
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Requested Amount using Einput */}
            <div>
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Requested amount (₹) <span className="text-red-500">*</span>
              </label>
              <Einput
                name="REQ_AMOUNT"
                type="number"
                placeholder="e.g. 50000"
                value={data.AdvanceMst.REQ_AMOUNT !== null ? data.AdvanceMst.REQ_AMOUNT : ""}
                handleInputChange={(f, val) => handleInputChange(f, val ? Number(val) : null)}
                className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
              />
            </div>

            {/* Request date using Einput */}
            <div>
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Request date
              </label>
              <Einput
                name="CurrentDate"
                type="text"
                readOnly
                value={todayFormatted}
                className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md !bg-slate-50/70 dark:!bg-slate-800/40 cursor-default"
              />
            </div>

            {/* Tenure (months) using Einput */}
            <div>
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Tenure (months) <span className="text-red-500">*</span>
              </label>
              <Einput
                name="TENURE_MONTH"
                type="number"
                placeholder="e.g. 3"
                value={data.AdvanceMst.TENURE_MONTH !== null ? data.AdvanceMst.TENURE_MONTH : ""}
                handleInputChange={(f, val) => handleInputChange(f, val ? Number(val) : null)}
                className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
              />
            </div>

            {/* Repayment start date using Einput */}
            <div>
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Repayment start date <span className="text-red-500">*</span>
              </label>
              <Einput
                name="REPAYMENT_START_DATE"
                type="date"
                value={data.AdvanceMst.REPAYMENT_START_DATE || defaultLastDate}
                handleInputChange={(f, val) => handleInputChange(f, val)}
                className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
              />
            </div>

            {/* Reason using Einput */}
            <div className="col-span-1 sm:col-span-2 lg:col-span-3">
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Reason <span className="text-red-500">*</span>
              </label>
              <Einput
                name="Reason"
                type="text"
                placeholder="Why is this needed?"
                value={data.AdvanceMst.Reason || ""}
                handleInputChange={(f, val) => handleInputChange(f, val)}
                className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
              />
            </div>

            {/* Show Calculation Button */}
            <div className="col-span-1 sm:col-span-2 lg:col-span-1 flex flex-col justify-end">
              <AButton
                type="button"
                variant="outline"
                onClick={showTabledata}
                className="w-full !h-11 sm:!h-12 !rounded-lg !text-sm sm:!text-md font-semibold border-indigo-200 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 cursor-pointer"
              >
                Show {name} Calculation
              </AButton>
            </div>

            {/* Approvers Row */}
            <div className="col-span-1 sm:col-span-2 lg:col-span-4 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-1">
              <div>
                <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                  Approver 1
                </label>
                <Einput
                  name="APPR_1_CODE"
                  type="text"
                  readOnly
                  placeholder="Approver 1"
                  value={aprname.apr1name || "—"}
                  className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md !bg-slate-50/70 dark:!bg-slate-800/40 cursor-default"
                />
              </div>

              <div>
                <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                  Approver 2
                </label>
                <Einput
                  name="APPR_2_CODE"
                  type="text"
                  readOnly
                  placeholder="Approver 2"
                  value={aprname.apr2name || "—"}
                  className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md !bg-slate-50/70 dark:!bg-slate-800/40 cursor-default"
                />
              </div>

              <div>
                <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                  Approver 3
                </label>
                <Einput
                  name="APPR_3_CODE"
                  type="text"
                  readOnly
                  placeholder="Approver 3"
                  value={aprname.apr3name || "—"}
                  className="!h-11 sm:!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md !bg-slate-50/70 dark:!bg-slate-800/40 cursor-default"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Bottom Dual Tables Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {/* Left Table: Repayment Schedule */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                    {name} Calculation
                  </div>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500">
                    Deducted from salary each month end
                  </div>
                </div>

             
              </div>

              {tabledata.length > 0 ? (
                <div className="pt-2">
                  <ServiceTablePagination
                    columns={scheduleColumns}
                    data={tabledata}
                    check={false}
                    showColumnFilters={false}
                    showTopSearch={false}
                    showExcelExport={true}
                    showPageSizeInFooter={false}
                    size="small"
                    containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-2 [&_th]:!px-3 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_td]:!py-2 [&_td]:!px-3 [&_td]:!text-xs [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80 [&_table]:w-full"
                  />
                </div>
              ) : (
                <div className="py-16 text-center text-sm sm:text-md text-slate-400 dark:text-slate-500">
                  Enter amount, tenure and start date and click &quot;Show {name} Calculation&quot;.
                </div>
              )}
            </div>
          </div>

          {/* Right Table: Requests by Employee */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                    My Requests
                  </div>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500">
                    {tabledata1.length} request{tabledata1.length === 1 ? "" : "s"} · ₹
                    {totalOutstanding.toLocaleString("en-IN")} outstanding
                  </div>
                </div>
              </div>

              {tabledata1.length > 0 ? (
                <div className="pt-2">
                  <ServiceTablePagination
                    columns={requestHistoryColumns}
                    data={tabledata1}
                    check={false}
                    showColumnFilters={false}
                    showTopSearch={false}
                    showExcelExport={false}
                    showPageSizeInFooter={false}
                    size="small"
                    containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-2 [&_th]:!px-3 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_td]:!py-2 [&_td]:!px-3 [&_td]:!text-xs [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80 [&_table]:w-full"
                  />
                </div>
              ) : (
                <div className="py-16 text-center text-sm sm:text-md text-slate-400 dark:text-slate-500">
                  {data.AdvanceMst.OnBehalfEmpCode
                    ? "No previous requests found for this employee."
                    : "Select an employee above to see their past requests."}
                </div>
              )}
            </div>
          </div>
        </div>

      {/* Global Loader */} 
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
