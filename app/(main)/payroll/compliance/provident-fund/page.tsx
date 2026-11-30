"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { ArrowDown, Download, RotateCcw, Search } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Eselect from "@/components/atoms/Eselect";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";
import CardView from "@/components/Templates/card";

function showSideAlert(message: string, type: "success" | "error" | "warning" | "info") {
  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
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

  Toast.fire({
    icon: type,
    title: message,
  });
}

type TabType = "all" | "identity" | "contribution";

export default function ProvidentFundReport() {
  const user = useCurrentUser();

  // Master Data Options
  const [brLocationData, setBrLocationData] = useState<any[]>([]);
  const [locationData, setLocationData] = useState<any[]>([]);
  const [sectionData, setSectionData] = useState<any[]>([]);
  const [channelData, setChannelData] = useState<any[]>([]);

  // Filter States
  const [dates, setDates] = useState<any>({
    salyear: "2026",
    SalMnth: "10",
    Br_Location: "",
    Section: "",
    Channel: "",
    Location: "",
  });

  // Table & Loading States
  const [tabledata, setTabledata] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Helpers
  const formatDateToDDMMYYYY = (dateString: any) => {
    if (!dateString) return "—";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return String(dateString);
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch {
      return String(dateString);
    }
  };

  const formatAadhaar = (val: any) => {
    if (!val || val === "—") return "—";
    const str = String(val).replace(/\s+/g, "");
    if (str.length >= 4) {
      const last4 = str.slice(-4);
      return `XXXX XXXX ${last4}`;
    }
    return String(val);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  // Month list
  const monthsArray = useMemo(
    () => [
      { label: "January", value: 1 },
      { label: "February", value: 2 },
      { label: "March", value: 3 },
      { label: "April", value: 4 },
      { label: "May", value: 5 },
      { label: "June", value: 6 },
      { label: "July", value: 7 },
      { label: "August", value: 8 },
      { label: "September", value: 9 },
      { label: "October", value: 10 },
      { label: "November", value: 11 },
      { label: "December", value: 12 },
    ],
    []
  );

  const monthOptionsForSelect = useMemo(() => {
    return monthsArray.map((m) => ({
      value: String(m.value),
      label: m.label,
    }));
  }, [monthsArray]);

  // Financial Years
  const getCurrentFinancialYear = () => {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const financialYearStartMonth = 3;
    if (currentDate.getMonth() < financialYearStartMonth) {
      return currentYear - 1;
    }
    return currentYear;
  };

  const generateFinancialYearsArray = () => {
    const currentYear = getCurrentFinancialYear();
    const financialYears = [];

    for (let i = 0; i < 5; i++) {
      const startYear = currentYear - i;
      financialYears.push({
        value: `${startYear + 1}`,
        label: `${startYear + 1}`,
      });
    }
    return financialYears;
  };
  const yearoptions = useMemo(() => generateFinancialYearsArray(), []);

  // Set default month & year on mount
  useEffect(() => {
    const now = new Date();
    const currentMonthVal = String(now.getMonth() + 1);
    const currentYearVal = String(now.getFullYear());
    setDates((prev: any) => ({
      ...prev,
      salyear: prev.salyear || currentYearVal,
      SalMnth: prev.SalMnth || currentMonthVal,
    }));
  }, []);

  const handleDateChange = (name: string, value: any) => {
    setDates((prevData: any) => ({
      ...prevData,
      [name]: value ?? "",
    }));
  };

  // Fetch Masters
  const PreData = async () => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/MstData`,
        { branch: user?.branch },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setBrLocationData(response.data?.Br_Location || []);
      setLocationData(response.data?.Locations || []);
      setSectionData(response.data?.Section || []);
      setChannelData(response.data?.Channel || []);
    } catch (err) {
      console.error("Error loading master data:", err);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      PreData();
    }
  }, [user?.Comp_Code]);

  // Transform master items for Eselect
  const makeEselectOptions = (rawList: any[], defaultLabel: string) => {
    const list = (rawList || []).map((item: any) => {
      const value = item.value ?? item.code ?? item.ID ?? item.Location_Code ?? item.Section_Code ?? item;
      const label = item.label ?? item.name ?? item.Location_Name ?? item.Section_Name ?? item;
      return {
        value: String(value ?? ""),
        label: String(label ?? value ?? ""),
      };
    });
    return [{ value: "", label: defaultLabel }, ...list];
  };

  const clusterOptions = useMemo(
    () => makeEselectOptions(brLocationData, "All clusters"),
    [brLocationData]
  );
  const branchOptions = useMemo(
    () => makeEselectOptions(locationData, "All branches"),
    [locationData]
  );
  const sectionOptions = useMemo(
    () => makeEselectOptions(sectionData, "All sections"),
    [sectionData]
  );
  const channelOptions = useMemo(
    () => makeEselectOptions(channelData, "All channels"),
    [channelData]
  );

  // Fetch Report Data
  const ShowShiftChangeData = async () => {
    if (!dates?.SalMnth || !dates?.salyear) {
      showSideAlert("Please Select Year and Month ", "error");
      return;
    }
    setIsLoading(true);
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/hrmsreport/getPFdata`,
        {
          Loc_code: user?.branch,
          Month: dates?.SalMnth,
          Year: dates?.salyear,
          Cluster: dates?.Br_Location || null,
          section: dates?.Section || null,
          channel: dates?.Channel || null,
          location: dates?.Location || null,
          Type: 2,
        },
        {
          headers: { compcode: user?.Comp_Code },
        }
      );

      const records = result?.data?.result || [];
      setTabledata(records);
      if (records.length === 0) {
        showSideAlert("No records found for the selected period", "info");
      }
    } catch (error) {
      console.error("Error fetching Provident Fund Report:", error);
      showSideAlert("Failed to fetch report data", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Text Report (#~# delimited)
  const generateTextReport = (data: any[]) => {
    const headers = [""];
    const lines = [headers.join("#~#")];

    data.forEach((row: any) => {
      const values = [
        row.UAN_No || "",
        row.EmployeeName ? String(row.EmployeeName).toUpperCase() : "",
        Number(row.Gross_Earn ?? 0),
        Number(row.PF_Salary ?? 0),
        Number(row.PF_Salary ?? 0),
        Number(row.PF_Salary ?? 0),
        Number(row.pf_employee ?? 0),
        Number(row.pf_emplpension ?? 0),
        Number(row.pf_employer ?? 0),
        row.Absent_Value ?? 0,
        row.AdvRefund ?? "0",
        "",
      ];
      lines.push(values.join("#~#"));
    });

    return lines.join("\n");
  };

  const downloadTextFile = (content: string, fileName: string) => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    saveAs(blob, fileName);
  };

  // Export Both / ECR
  const handleExportBoth = async () => {
    if (!tabledata || tabledata.length === 0) {
      showSideAlert("No data to export", "error");
      return;
    }

    const filteredData = tabledata.filter((row: any) => {
      const uan = row.UAN_No;
      if (uan === null || uan === undefined) return false;
      const uanStr = String(uan).trim();
      if (uanStr === "") return false;
      return /^\d+$/.test(uanStr);
    });

    if (filteredData.length === 0) {
      showSideAlert("No valid data (UN missing in all rows)", "error");
      return;
    }

    const sortedData = [...filteredData].sort((a: any, b: any) => {
      return String(a.EMPCODE || "").localeCompare(String(b.EMPCODE || ""), undefined, {
        numeric: true,
        sensitivity: "base",
      });
    });

    const monthLabel = monthsArray.find((m) => String(m.value) === String(dates?.SalMnth))?.label || "";
    const suffix = `${monthLabel}_${dates?.salyear || ""}`;

    setIsExporting(true);
    try {
      // 1. Excel Report
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("PF Report");

      worksheet.columns = [
        { header: "UAN", key: "UN", width: 18 },
        { header: "Member Name", key: "MemberName", width: 22 },
        { header: "Gross Wages", key: "GrossWages", width: 16 },
        { header: "EPF Wages", key: "PF_Salary", width: 16 },
        { header: "EPS Wages", key: "PF_Salary1", width: 16 },
        { header: "EDLI Wages", key: "PF_Salary2", width: 16 },
        { header: "EPF Contribution", key: "pf_employee", width: 18 },
        { header: "EPF EPS", key: "pf_emplpension", width: 16 },
        { header: "EPS Contribution ", key: "pf_employer", width: 18 },
        { header: "NCP Days", key: "NCPDays", width: 14 },
        { header: "Adv Refund", key: "AdvRefund", width: 14 },
      ];

      const headerRow = worksheet.getRow(1);
      headerRow.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF008000" },
        };
        cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
        cell.alignment = { horizontal: "center", vertical: "middle" };
      });

      sortedData.forEach((row: any) => {
        worksheet.addRow({
          UN: row.UAN_No || "",
          MemberName: row.EmployeeName ? String(row.EmployeeName).toUpperCase() : "",
          GrossWages: row.Gross_Earn ?? "",
          PF_Salary: row.PF_Salary ?? "",
          PF_Salary1: row.PF_Salary ?? "",
          PF_Salary2: row.PF_Salary ?? "",
          pf_employee: row.pf_employee ?? "",
          pf_emplpension: row.pf_emplpension ?? "",
          pf_employer: row.pf_employer ?? "",
          NCPDays: row.Absent_Value ?? "",
          AdvRefund: row?.AdvRefund ?? "0",
        });
      });

      const buffer = await workbook.xlsx.writeBuffer();
      const excelBlob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(excelBlob, `PF_Report_${suffix}.xlsx`);

      // 2. Text Report (#~# delimited)
      const textContent = generateTextReport(sortedData);
      downloadTextFile(textContent, `PF_Text_Report_${suffix}.txt`);
      showSideAlert("Export files generated successfully", "success");
    } catch (e) {
      console.error("Export error:", e);
      showSideAlert("Failed to generate export files", "error");
    } finally {
      setIsExporting(false);
    }
  };

  // Dedicated Excel Only Export
  const handleExportExcelOnly = async () => {
    if (!tabledata || tabledata.length === 0) {
      showSideAlert("No data to export", "error");
      return;
    }

    const monthLabel = monthsArray.find((m) => String(m.value) === String(dates?.SalMnth))?.label || "";
    const suffix = `${monthLabel}_${dates?.salyear || ""}`;

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("PF Report");

    worksheet.columns = [
      { header: "EMP CODE", key: "EMPCODE", width: 14 },
      { header: "EMPLOYEE NAME", key: "EmployeeName", width: 22 },
      { header: "MONTH", key: "SalMnth", width: 12 },
      { header: "YEAR", key: "salyear", width: 10 },
      { header: "DESIGNATION", key: "Designation", width: 18 },
      { header: "MOBILE", key: "MOBILENO", width: 14 },
      { header: "AADHAAR", key: "UID_NO", width: 18 },
      { header: "PF APPLICABLE", key: "PF Applicable", width: 14 },
      { header: "PF NUMBER", key: "PF Number", width: 20 },
      { header: "UAN", key: "UAN_No", width: 16 },
      { header: "PF DOJ", key: "PF_Date", width: 14 },
      { header: "MONTH DAYS", key: "Monthdays", width: 12 },
      { header: "PAID DAYS", key: "Paid_Days", width: 12 },
      { header: "LOP DAYS", key: "Absent_Value", width: 12 },
      { header: "PF SALARY", key: "PF_Salary", width: 14 },
      { header: "GROSS WAGES", key: "Gross_Earn", width: 14 },
      { header: "PF EMPLOYEE", key: "pf_employee", width: 14 },
      { header: "PF EMPLOYER", key: "pf_employer", width: 14 },
      { header: "PF ADMIN", key: "pf_employer_admin", width: 14 },
      { header: "PF PENSION", key: "pf_emplpension", width: 14 },
      { header: "PF EDLI", key: "PF_EDLI", width: 14 },
      { header: "LOCATION", key: "Location", width: 16 },
      { header: "DEPARTMENT", key: "Department", width: 16 },
    ];

    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF4F46E5" },
      };
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.alignment = { horizontal: "center", vertical: "middle" };
    });

    tabledata.forEach((row: any) => {
      worksheet.addRow({
        EMPCODE: row.EMPCODE ? String(row.EMPCODE).toUpperCase() : "",
        EmployeeName: row.EmployeeName ? String(row.EmployeeName).toUpperCase() : "",
        SalMnth: monthsArray.find((m) => String(m.value) === String(row.SalMnth))?.label || row.SalMnth || "",
        salyear: row.salyear ?? "",
        Designation: row.Designation ?? "",
        MOBILENO: row.MOBILENO ?? "",
        UID_NO: row.UID_NO ?? "",
        "PF Applicable": row["PF Applicable"] ?? "",
        "PF Number": row["PF Number"] ?? "",
        UAN_No: row.UAN_No ?? "",
        PF_Date: formatDateToDDMMYYYY(row.PF_Date),
        Monthdays: row.Monthdays ?? "",
        Paid_Days: row.Paid_Days ?? "",
        Absent_Value: row.Absent_Value ?? "",
        PF_Salary: row.PF_Salary ?? "",
        Gross_Earn: row.Gross_Earn ?? "",
        pf_employee: row.pf_employee ?? "",
        pf_employer: row.pf_employer ?? "",
        pf_employer_admin: row.pf_employer_admin ?? "",
        pf_emplpension: row.pf_emplpension ?? "",
        PF_EDLI: row.PF_EDLI ?? "",
        Location: row.Location ?? "",
        Department: row.Department ?? "",
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const excelBlob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(excelBlob, `Provident_Fund_Report_${suffix}.xlsx`);
  };

  // KPI Calculations
  const summary = useMemo(() => {
    if (!tabledata || tabledata.length === 0) {
      return {
        pfMembers: 0,
        notApplicable: 0,
        epfWages: 0,
        employeeShare: 0,
        employerShare: 0,
        epsAmount: 0,
        epfEmployerAmount: 0,
        totalDeposit: 0,
        nextMonthName: "Next Month",
      };
    }

    let members = 0;
    let notApp = 0;
    let epfWagesSum = 0;
    let employeeShareSum = 0;
    let epsSum = 0;
    let epfEmployerSum = 0;
    let adminSum = 0;

    tabledata.forEach((r: any) => {
      const isApplicable =
        String(r["PF Applicable"]).toLowerCase() === "yes" ||
        r["PF Applicable"] === 1 ||
        r["PF Applicable"] === true;
      if (isApplicable) {
        members++;
      } else {
        notApp++;
      }

      epfWagesSum += Number(r.PF_Salary || 0);
      employeeShareSum += Number(r.pf_employee || 0);
      epsSum += Number(r.pf_emplpension || 0);
      epfEmployerSum += Number(r.pf_employer || 0);
      adminSum += Number(r.pf_employer_admin || 0);
    });

    const employerShareSum = epsSum + epfEmployerSum;
    const totalDeposit = employeeShareSum + employerShareSum + adminSum;

    // Determine next month for "Due by 15th"
    const currentMonthNum = Number(dates?.SalMnth) || 10;
    const nextMonthIdx = currentMonthNum >= 12 ? 0 : currentMonthNum;
    const nextMonthName = monthsArray[nextMonthIdx]?.label || "Next Month";

    return {
      pfMembers: members,
      notApplicable: notApp,
      epfWages: epfWagesSum,
      employeeShare: employeeShareSum,
      employerShare: employerShareSum,
      epsAmount: epsSum,
      epfEmployerAmount: epfEmployerSum,
      totalDeposit,
      nextMonthName,
    };
  }, [tabledata, dates?.SalMnth, monthsArray]);

  // Current selected month label
  const selectedPeriodLabel = useMemo(() => {
    const monthObj = monthsArray.find((m) => String(m.value) === String(dates?.SalMnth));
    return `${monthObj?.label || "October"} ${dates?.salyear || "2026"}`;
  }, [dates?.SalMnth, dates?.salyear, monthsArray]);

  // Filter Data by Search Query
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return tabledata;
    const q = searchQuery.toLowerCase().trim();
    return tabledata.filter((row: any) => {
      return (
        String(row.EMPCODE || "").toLowerCase().includes(q) ||
        String(row.EmployeeName || "").toLowerCase().includes(q) ||
        String(row.UAN_No || "").toLowerCase().includes(q) ||
        String(row.MOBILENO || "").toLowerCase().includes(q) ||
        String(row.UID_NO || "").toLowerCase().includes(q) ||
        String(row.Designation || "").toLowerCase().includes(q) ||
        String(row.Location || "").toLowerCase().includes(q) ||
        String(row.Department || "").toLowerCase().includes(q)
      );
    });
  }, [tabledata, searchQuery]);

  // All 31 Columns from Old UI with High Precision Modern Styling
  const allColumns = useMemo(
    () => [
      {
        Header: "EMP CODE",
        accessor: "EMPCODE",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-800 dark:text-slate-100 text-md">
            {value ? String(value).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        Header: "EMPLOYEE NAME",
        accessor: "EmployeeName",
        Cell: ({ value }: any) => (
          <span className="font-medium text-slate-700 dark:text-slate-300 text-md whitespace-nowrap">
            {value ? String(value).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        Header: "MONTH",
        accessor: "SalMnth",
        Cell: ({ value }: any) => {
          const m = monthsArray.find((item) => String(item.value) === String(value));
          return (
            <span className="text-slate-600 dark:text-slate-300 text-md">
              {m ? m.label.slice(0, 3) : value || "—"}
            </span>
          );
        },
      },
      {
        Header: "YEAR",
        accessor: "salyear",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-300 text-md">
            {value ?? "—"}
          </span>
        ),
      },
      {
        Header: "DESIGNATION",
        accessor: "Designation",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-300 text-md whitespace-nowrap">
            {value ? String(value).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        Header: "MOBILE",
        accessor: "MOBILENO",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-300 text-md whitespace-nowrap">
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "AADHAAR",
        accessor: "UID_NO",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-300 text-md whitespace-nowrap tracking-wide">
            {formatAadhaar(value)}
          </span>
        ),
      },
      {
        Header: "PF APPLICABLE",
        accessor: "PF Applicable",
        Cell: ({ value }: any) => {
          const isYes =
            String(value).toLowerCase() === "yes" || value === 1 || value === true;
          return (
            <span
              className={`text-md font-semibold ${
                isYes
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-slate-400 dark:text-slate-500"
              }`}
            >
              {value || "—"}
            </span>
          );
        },
      },
      {
        Header: "PF NUMBER",
        accessor: "PF Number",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-300 text-md whitespace-nowrap font-mono">
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "UAN",
        accessor: "UAN_No",
        Cell: ({ value }: any) => (
          <span className="text-slate-700 dark:text-slate-200 text-md whitespace-nowrap font-mono font-medium">
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "PF DOJ",
        accessor: "PF_Date",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-300 text-md whitespace-nowrap">
            {formatDateToDDMMYYYY(value)}
          </span>
        ),
      },
      {
        Header: "MONTH DAYS",
        accessor: "Monthdays",
        Cell: ({ value }: any) => (
          <span className="text-slate-700 dark:text-slate-300 text-md text-center block">
            {value ?? "—"}
          </span>
        ),
      },
      {
        Header: "PAID DAYS",
        accessor: "Paid_Days",
        Cell: ({ value }: any) => (
          <span className="text-slate-700 dark:text-slate-300 text-md text-center block font-medium">
            {value ?? "—"}
          </span>
        ),
      },
      {
        Header: "LOP DAYS",
        accessor: "Absent_Value",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md text-center block">
            {value ?? 0}
          </span>
        ),
      },
      {
        Header: "PF SALARY",
        accessor: "PF_Salary",
        Cell: ({ value }: any) => (
          <span className="text-slate-800 dark:text-slate-200 text-md font-semibold">
            {value != null ? Number(value).toLocaleString("en-IN") : "—"}
          </span>
        ),
      },
      {
        Header: "GROSS WAGES",
        accessor: "Gross_Earn",
        Cell: ({ value }: any) => (
          <span className="text-slate-700 dark:text-slate-300 text-md font-medium">
            {value != null ? Number(value).toLocaleString("en-IN") : "—"}
          </span>
        ),
      },
      {
        Header: "PF EMPLOYEE",
        accessor: "pf_employee",
        Cell: ({ value }: any) => (
          <span className="text-emerald-700 dark:text-emerald-400 text-md font-semibold">
            {value != null ? Number(value).toLocaleString("en-IN") : "—"}
          </span>
        ),
      },
      {
        Header: "PF EMPLOYER",
        accessor: "pf_employer",
        Cell: ({ value }: any) => (
          <span className="text-slate-700 dark:text-slate-300 text-md font-medium">
            {value != null ? Number(value).toLocaleString("en-IN") : "—"}
          </span>
        ),
      },
      {
        Header: "PF ADMIN",
        accessor: "pf_employer_admin",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md">
            {value != null ? Number(value).toLocaleString("en-IN") : "—"}
          </span>
        ),
      },
      {
        Header: "PF PENSION",
        accessor: "pf_emplpension",
        Cell: ({ value }: any) => (
          <span className="text-slate-700 dark:text-slate-300 text-md font-medium">
            {value != null ? Number(value).toLocaleString("en-IN") : "—"}
          </span>
        ),
      },
      {
        Header: "PF EDLI",
        accessor: "PF_EDLI",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md">
            {value != null ? Number(value).toLocaleString("en-IN") : "—"}
          </span>
        ),
      },
      {
        Header: "REGION",
        accessor: "Region",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md whitespace-nowrap">
            {value ? String(value).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        Header: "CHANNEL",
        accessor: "Channel",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md whitespace-nowrap">
            {value ? String(value).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        Header: "CLUSTER",
        accessor: "Cluster",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md whitespace-nowrap">
            {value ? String(value).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        Header: "LOCATION",
        accessor: "Location",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md whitespace-nowrap">
            {value ? String(value).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        Header: "SECTION",
        accessor: "Section",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md whitespace-nowrap">
            {value ? String(value).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        Header: "DEPARTMENT",
        accessor: "Department",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md whitespace-nowrap">
            {value ? String(value).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        Header: "DOB",
        accessor: "DOB",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md whitespace-nowrap">
            {formatDateToDDMMYYYY(value)}
          </span>
        ),
      },
      {
        Header: "STATE",
        accessor: "PT_StateName",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md whitespace-nowrap">
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "JOINING DATE",
        accessor: "Joining Date",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md whitespace-nowrap">
            {formatDateToDDMMYYYY(value)}
          </span>
        ),
      },
      {
        Header: "STATUS",
        accessor: "Status Description",
        Cell: ({ value }: any) => (
          <span className="text-slate-600 dark:text-slate-400 text-md whitespace-nowrap">
            {value || "—"}
          </span>
        ),
      },
    ],
    [monthsArray]
  );

  // Active visible columns based on Pill Tabs (All / Identity / Contribution)
  const columns = useMemo(() => {
    if (activeTab === "identity") {
      const identityAccessors = [
        "EMPCODE",
        "EmployeeName",
        "Designation",
        "MOBILENO",
        "UID_NO",
        "PF Applicable",
        "PF Number",
        "UAN_No",
        "PF_Date",
        "DOB",
        "PT_StateName",
        "Joining Date",
        "Status Description",
      ];
      return allColumns.filter((col) => identityAccessors.includes(col.accessor));
    }
    if (activeTab === "contribution") {
      const contribAccessors = [
        "EMPCODE",
        "EmployeeName",
        "Monthdays",
        "Paid_Days",
        "Absent_Value",
        "Gross_Earn",
        "PF_Salary",
        "pf_employee",
        "pf_employer",
        "pf_employer_admin",
        "pf_emplpension",
        "PF_EDLI",
      ];
      return allColumns.filter((col) => contribAccessors.includes(col.accessor));
    }
    return allColumns;
  }, [allColumns, activeTab]);

  return (
    <div className="w-full min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220] p-3 sm:p-6 lg:p-7 space-y-4 max-w-full overflow-x-hidden">
      {/* Top Breadcrumb & Page Header matching Screenshot */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
      
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Provident fund report
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Monthly PF wages and contributions per employee. Download the ECR file to upload on the EPFO portal.
          </p>
        </div>

     
      </div>

      {/* 1. Main Filter Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Month */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Month <span className="text-red-500">*</span>
            </label>
            <Eselect
              title=""
              name="SalMnth"
              option={monthOptionsForSelect}
              initialValue={String(dates.SalMnth)}
              handleInputChange={handleDateChange}
              placeholder="Select month"
              className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm font-normal"
            />
          </div>

          {/* Year */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Year <span className="text-red-500">*</span>
            </label>
            <Eselect
              title=""
              name="salyear"
              option={yearoptions}
              initialValue={String(dates.salyear)}
              handleInputChange={handleDateChange}
              placeholder="Select year"
              className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm font-normal"
            />
          </div>

          {/* Cluster */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Cluster
            </label>
            <Eselect
              title=""
              name="Br_Location"
              option={clusterOptions}
              initialValue={dates.Br_Location}
              handleInputChange={handleDateChange}
              placeholder="All clusters"
              className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm font-normal"
            />
          </div>

          {/* Section */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Section
            </label>
            <Eselect
              title=""
              name="Section"
              option={sectionOptions}
              initialValue={dates.Section}
              handleInputChange={handleDateChange}
              placeholder="All sections"
              className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm font-normal"
            />
          </div>

          {/* Channel */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Channel
            </label>
            <Eselect
              title=""
              name="Channel"
              option={channelOptions}
              initialValue={dates.Channel}
              handleInputChange={handleDateChange}
              placeholder="All channels"
              className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm font-normal"
            />
          </div>

          {/* Branch */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Branch
            </label>
            <Eselect
              title=""
              name="Location"
              option={branchOptions}
              initialValue={dates.Location}
              handleInputChange={handleDateChange}
              placeholder="All branches"
              className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm font-normal"
            />
          </div>
        </div>

        {/* Filter Action Buttons Row matching Screenshot */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
          <AButton
            variant="primary"
            size="sm"
            onClick={ShowShiftChangeData}
            loading={isLoading}
            className="w-full sm:w-auto !bg-[#4F46E5] hover:!bg-[#4338CA] text-white !rounded-lg !px-6 !h-10 text-sm font-semibold shadow-xs transition-colors"
          >
            Show
          </AButton>

          <AButton
            variant="outline"
            size="sm"
            onClick={handleExportBoth}
            disabled={tabledata.length === 0 || isExporting}
            loading={isExporting}
            className="w-full sm:w-auto !rounded-lg !h-10 !px-4 text-sm font-semibold border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/30 hover:bg-emerald-100 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 mr-1" />
            Download ECR file
          </AButton>

          <span className="text-sm font-normal text-slate-500 dark:text-slate-400 sm:ml-1 text-center sm:text-left">
            Showing {selectedPeriodLabel}
          </span>
        </div>
      </div>

      {/* 2. KPI / Summary Cards Row matching Screenshot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Card 1: PF members */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              PF members
            </span>
          </div>
          <div className="my-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {summary.pfMembers}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">
            {summary.notApplicable} not applicable
          </span>
        </div>

        {/* Card 2: EPF wages */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-sky-500"></span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              EPF wages
            </span>
          </div>
          <div className="my-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(summary.epfWages)}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">
            Capped at ₹15,000
          </span>
        </div>

        {/* Card 3: Employee share */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Employee share
            </span>
          </div>
          <div className="my-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(summary.employeeShare)}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">
            12% of EPF wages
          </span>
        </div>

        {/* Card 4: Employer share */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Employer share
            </span>
          </div>
          <div className="my-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(summary.employerShare)}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">
            EPS {formatCurrency(summary.epsAmount)} · EPF {formatCurrency(summary.epfEmployerAmount)}
          </span>
        </div>

        {/* Card 5: Total to deposit */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total to deposit
            </span>
          </div>
          <div className="my-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(summary.totalDeposit)}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">
            Due by 15 {summary.nextMonthName}
          </span>
        </div>
      </div>

      {/* 3. Table Card Container */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
        {/* Table Top Controls matching Screenshot */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            {filteredData.length} employees
          </div>

          <div className="flex flex-wrap items-center gap-2.5 max-w-full">
            {/* View Pill Tabs */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 max-w-full overflow-x-auto shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`shrink-0 whitespace-nowrap px-3 py-1 rounded-md text-xs sm:text-sm md:text-md font-medium transition-all ${
                  activeTab === "all"
                    ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                All columns
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("identity")}
                className={`shrink-0 whitespace-nowrap px-3 py-1 rounded-md text-xs sm:text-sm md:text-md font-medium transition-all ${
                  activeTab === "identity"
                    ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                Identity
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("contribution")}
                className={`shrink-0 whitespace-nowrap px-3 py-1 rounded-md text-xs sm:text-sm md:text-md font-medium transition-all ${
                  activeTab === "contribution"
                    ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                Contribution
              </button>
            </div>
          </div>
        </div>

        {/* Data Table with ServiceTablePagination */}
        {filteredData.length > 0 ? (
          <div className="w-full min-w-0">
            <ServiceTablePagination
              columns={columns}
              data={filteredData}
              check={false}
              showColumnFilters={true}
              showTopSearch={true}
              showExcelExport={true}
              showPageSizeInFooter={true}
              resetFilters={true}
              size="small"
              containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-2.5 [&_th]:!px-3.5 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!tracking-wider [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_tbody]:!relative [&_tbody]:!z-0 [&_td]:!py-2.5 [&_td]:!px-3.5 [&_td]:!text-xs [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80 [&_table]:!min-w-max [&_table]:!w-max"
            />
            {/* Total Footer Row matching screenshot */}
            <div className="flex items-center justify-between px-3.5 py-2.5 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 rounded-b-lg text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span className="text-slate-500 dark:text-slate-400">Total</span>
              <span className="text-indigo-600 dark:text-indigo-400">
                {filteredData.length} employees
              </span>
            </div>
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="text-md text-slate-400 dark:text-slate-500">
              Select Month & Year, then click &quot;Show&quot; to load Provident Fund records.
            </p>
          </div>
        )}
      </div>

      {/* Global Loading Hashloader */}
      <HashloaderComponent isLoading={isLoading} />
    </div>
  );
}
