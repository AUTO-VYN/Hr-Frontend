"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { Download, Filter, Printer, Table as TableIcon } from "lucide-react";
import { FaFileAlt, FaUsers } from "react-icons/fa";
import { MdAttachFile } from "react-icons/md";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useToast } from "@/app/hooks/useToast";
import Toast from "@/components/ui/Toast";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import HashloaderComponent from "@/components/Templates/hashloader";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFormData } from "../Context/FormDataContext";

const WAGE_BASE_OPTIONS = [
  { key: "Basic", sqlColumn: "BasicDa", label: "Basic" },
  { key: "HRA", sqlColumn: "HRA", label: "HRA" },
  { key: "CONVEN", sqlColumn: "CONVEN", label: "Conveyance" },
  { key: "Washing", sqlColumn: "wa", label: "Washing Allowance" },
  { key: "medical", sqlColumn: "medical", label: "Medical" },
  { key: "Other_Earn", sqlColumn: "Other_Earn", label: "Other Earnings" },
  { key: "total Wages", sqlColumn: "SalAmt", label: "Total Wages" },
  { key: "Basic DA", sqlColumn: "BasicDa", label: "Basic DA" },
  { key: "Basic DA Calc", sqlColumn: "BasicDaCalc", label: "Basic DA Calc" },
  { key: "MISC_EARN", sqlColumn: "MISC_EARN", label: "MISC EARN" },
];

const keyToSqlMap: Record<string, string> = {
  Basic: "Basic DA",
  "Basic DA": "Basic DA",
  "Basic DA Calc": "BasicDaCalc",
  HRA: "HRA",
  CONVEN: "CONVEN",
  Washing: "wa",
  medical: "medical",
  Other_Earn: "Other_Earn",
  "total Wages": "SalAmt",
  MISC_EARN: "MISC_EARN",
  "MISC EARN": "MISC_EARN",
  tds: "tds",
};

type CustomAdjustment = {
  id: string;
  name: string;
  type: "earning" | "deduction";
  valueType: "percentage" | "amount";
  appliedOn: string[];
  value: number;
  amount: number;
};

function showSideAlert(
  message: string,
  type: "success" | "warning" | "error" | "info"
) {
  const ToastAlert = Swal.mixin({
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
  ToastAlert.fire({ icon: type, title: message });
}

function numberToWords(num: number): string {
  if (num === 0) return "Zero Only";
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const convertBelowThousand = (n: number) => {
    let str = "";
    if (n >= 100) {
      str += ones[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }
    if (n >= 20) {
      str += tens[Math.floor(n / 10)] + " ";
      n %= 10;
    }
    if (n > 0) {
      str += ones[n] + " ";
    }
    return str.trim();
  };

  let result = "";
  if (num >= 10000000) {
    result += convertBelowThousand(Math.floor(num / 10000000)) + " Crore ";
    num %= 10000000;
  }
  if (num >= 100000) {
    result += convertBelowThousand(Math.floor(num / 100000)) + " Lakh ";
    num %= 100000;
  }
  if (num >= 1000) {
    result += convertBelowThousand(Math.floor(num / 1000)) + " Thousand ";
    num %= 1000;
  }
  if (num > 0) {
    result += convertBelowThousand(num);
  }
  return result.trim() + " Only";
}

function amountInWords(amount: number) {
  if (amount === 0) return "Zero Only";
  if (amount < 0) return `Minus ${numberToWords(Math.round(Math.abs(amount)))}`;
  return numberToWords(Math.round(amount));
}

function formatDate(dateString: string) {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "N/A";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

function calculateService(startDate: any, endDate: any) {
  if (!startDate || !endDate) return "-";
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return "-";
  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();
  if (days < 0) {
    months--;
    const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  return `${years} Year(s) ${months} Month(s) ${days} Day(s)`;
}

function calculateDates(year: any, monthStart: any, monthEnd: any, month: any) {
  const parsedYear = parseInt(year, 10);
  const fiscalYearstart =
    parseInt(monthStart) >= month ? parsedYear : parsedYear + 1;
  const fiscalYearend =
    parseInt(monthEnd) >= month ? parsedYear : parsedYear + 1;
  const startDate = new Date(fiscalYearstart, parseInt(monthStart) - 1, 2);
  const endDate = new Date(fiscalYearend, parseInt(monthEnd), 1);
  return {
    start: startDate.toISOString().slice(0, 10),
    end: endDate.toISOString().slice(0, 10),
  };
}

const MONTH_OPTIONS = [
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

export default function FullFinalSettlementPage() {
  const user = useCurrentUser() as any;
  const userRef = useRef<any>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();
  const { formData: navFormData, setFormData: setNavFormData } = useFormData();

  const [allLocations, setAllLocations] = useState<any[]>([]);
  const [loc_code, setloc_code] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<{
    Month: string;
    Year: string;
    EmpCode: string[];
    loc_code: string;
  }>({
    Month: "",
    Year: "",
    EmpCode: [],
    loc_code: "all",
  });
  const [empcode, setEmpcode] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [Data, setData] = useState<any[] | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [compAddress, setCompAddress] = useState("");
  const [policy, setPolicy] = useState<any>(null);
  const [showButtonClicked, setShowButtonClicked] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<"filter" | "data">("filter");
  const [companyLogo, setcompanyLogo] = useState<string | null>(null);
  const [data1, setData1] = useState<any>({});

  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

  const componentRef = useRef<HTMLDivElement>(null);
  const dataSectionRef = useRef<HTMLDivElement>(null);
  const componentRef1 = useRef<HTMLDivElement>(null);

  const YearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => ({
      value: `${currentYear - i}`,
      label: `${currentYear - i}`,
    }));
  }, []);

  const fetchLocation = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/masters`,
        { Comp_Code: activeUser?.Comp_Code },
        { headers: { compcode: activeUser?.Comp_Code, name: activeUser?.name } }
      );
      const locations = response?.data?.data?.LOCATION || [];
      setAllLocations(locations);
      setloc_code([{ value: "all", label: "All Locations" }, ...locations]);
    } catch (error) {
      console.error("Error fetching locations:", error);
    }
  };

  const fetchPolicy = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/getSalaryPolicy`,
        {},
        { headers: { compcode: activeUser?.Comp_Code } }
      );
      setPolicy(res.data?.data || null);
    } catch (error) {
      console.error("Error fetching salary policy:", error);
    }
  };

  const fetchLogo = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Tvicm/PrintData`,
        {
          multi_loc: activeUser?.branch,
          UTD: "",
          SALE_CUST_CODE: "",
        },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setData1(result.data?.a?.[0]?.[0] || {});
      setcompanyLogo(result.data?.complogo || null);
    } catch (error) {
      console.error("Error occurred:", error);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      fetchLocation();
      fetchPolicy();
      fetchLogo();
    }
  }, [user?.Comp_Code]);

  useEffect(() => {
    if (navFormData?.ffPrefill && navFormData?.ffEmpCode) {
      setFormData((prev) => ({
        ...prev,
        Month: String(navFormData.ffMonth || ""),
        Year: String(navFormData.ffYear || ""),
        EmpCode: [String(navFormData.ffEmpCode)],
        loc_code: String(navFormData.ffLocCode || "all"),
      }));
    }
  }, [navFormData?.ffPrefill, empcode.length]);

  const fetchEmployees = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    try {
      setIsLoading(true);
      let locationParam = formData.loc_code;
      if (locationParam === "all") {
        locationParam = allLocations.map((loc) => loc.value).join(",");
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/getEmployeeFullFinal`,
        {
          Loc_code: locationParam,
          Month: formData.Month,
          Year: formData.Year,
        },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setEmpcode(response.data?.data || []);

      if (!navFormData?.ffPrefill) {
        setFormData((prev) => ({ ...prev, EmpCode: [] }));
        setShowButtonClicked(false);
        setData(null);
        setActiveTab("filter");
      }
    } catch (error) {
      console.error("Error fetching employees:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (
      user?.Comp_Code &&
      formData.loc_code &&
      formData.Month &&
      formData.Year
    ) {
      fetchEmployees();
    }
  }, [user?.Comp_Code, formData.loc_code, formData.Month, formData.Year]);

  const PaySlip = async () => {
    const activeUser = userRef.current || user;
    const { Month: month, Year: year, EmpCode, loc_code: loc } = formData;

    if (!month) {
      showSideAlert("Please select a Month", "warning");
      return;
    }
    if (!year) {
      showSideAlert("Please select a Year", "warning");
      return;
    }
    if (!EmpCode || EmpCode.length === 0) {
      showSideAlert("Please select at least one Employee", "warning");
      return;
    }

    try {
      setIsLoading(true);
      const { start, end } = calculateDates(year, month, month, 1);
      const empCodes = Array.isArray(EmpCode) ? EmpCode : [EmpCode];

      let locationParam = loc;
      if (loc === "all") {
        locationParam = allLocations.map((l) => l.value).join(",");
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/FullFinalPaySlip`,
        {
          location: locationParam,
          department: "",
          empcode: empCodes,
          dateFrom: start,
          dateto: end,
          employeeType: "",
          EmpType: "",
        },
        { headers: { compcode: activeUser?.Comp_Code } }
      );

      const resData = response.data?.data;
      if (resData?.length > 0) {
        setData(resData);
        setShowButtonClicked(true);
        setCompanyName(resData[0]?.comp_name || "N/A");
        setCompAddress(resData[0]?.Comp_Address || "N/A");
        setActiveTab("data");

        setTimeout(() => {
          dataSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 300);

        if (!navFormData?.ffPrefill) {
          showSideAlert("Data fetched successfully", "success");
        }
      } else {
        setData([]);
        setShowButtonClicked(false);
        setActiveTab("data");
        showSideAlert("No Data Found for selected employees", "warning");
      }
    } catch (error) {
      console.error("Error fetching payslip data:", error);
      Swal.fire("Error", "Failed to fetch salary slip data.", "error");
      setActiveTab("data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const shouldAutoRun =
      navFormData?.ffPrefill &&
      formData.Month &&
      formData.Year &&
      formData.EmpCode?.length > 0 &&
      allLocations.length > 0 &&
      !isDataLoaded;

    if (shouldAutoRun) {
      setIsDataLoaded(true);
      PaySlip().then(() => {
        setNavFormData((prev: any) => ({ ...prev, ffPrefill: false }));
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    navFormData?.ffPrefill,
    allLocations.length,
    formData.Month,
    formData.Year,
    formData.EmpCode,
  ]);

  const sumWageBase = (employeeData: any, keys: string[]): number => {
    if (!employeeData || !keys || keys.length === 0) return 0;
    let total = 0;
    keys.forEach((key) => {
      const sqlColumn = keyToSqlMap[key] || key;
      let value = 0;
      const cleanKey = key.toLowerCase().replace(/[\s_]/g, "");

      if (
        employeeData[sqlColumn] !== undefined &&
        employeeData[sqlColumn] !== null
      ) {
        value = Number(employeeData[sqlColumn]) || 0;
      } else if (
        employeeData[key] !== undefined &&
        employeeData[key] !== null
      ) {
        value = Number(employeeData[key]) || 0;
      } else {
        const foundKey = Object.keys(employeeData).find(
          (k) => k.toLowerCase().replace(/[\s_]/g, "") === cleanKey
        );
        if (
          foundKey &&
          employeeData[foundKey] !== undefined &&
          employeeData[foundKey] !== null
        ) {
          value = Number(employeeData[foundKey]) || 0;
        }
      }

      if (value === 0 && Array.isArray(employeeData.salary)) {
        const salaryItem = employeeData.salary.find(
          (s: any) =>
            s.head && s.head.toLowerCase().replace(/[\s_]/g, "") === cleanKey
        );
        if (salaryItem) value = Number(salaryItem.amount) || 0;
      }

      if (value === 0 && Array.isArray(employeeData.earnings)) {
        const earningItem = employeeData.earnings.find(
          (e: any) =>
            e.head && e.head.toLowerCase().replace(/[\s_]/g, "") === cleanKey
        );
        if (earningItem) value = Number(earningItem.amount) || 0;
      }

      total += value;
    });
    return total;
  };

  const computeCustomAmount = (item: CustomAdjustment, employeeData: any) => {
    if (item.valueType === "amount") return Number(item.value) || 0;
    const base = sumWageBase(employeeData, item.appliedOn);
    return Math.round(((base * (Number(item.value) || 0)) / 100) * 100) / 100;
  };

  const saveAdjustment = async (payload: any) => {
    const activeUser = userRef.current || user;
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/hrmsreport/saveFullFinalAdjustments`,
        {
          EmpCode: selectedEmployee["Employee Code"],
          SalMonth: formData.Month,
          SalYear: formData.Year,
          ...payload,
        },
        { headers: { compcode: activeUser?.Comp_Code } }
      );
      showSideAlert("Saved Successfully", "success");
      PaySlip();
    } catch {
      showSideAlert("Error Saving", "error");
    }
  };

  const printHtmlSection = (
    ref: React.RefObject<HTMLDivElement>,
    title: string
  ) => {
    if (!ref.current) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 16px; color: #000; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; }
            th, td { border-bottom: 1px solid #ddd; padding: 4px 6px; }
            .box { border: 1px solid #000; padding: 12px; margin-bottom: 16px; }
            .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
          </style>
        </head>
        <body>
          ${ref.current.innerHTML}
          <script>
            window.onload = function() { window.print(); window.close(); };
          <\/script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const generatePDF = () => {
    if (!showButtonClicked || !Data || Data.length === 0) {
      showSideAlert("Please click 'Show' first to load data", "warning");
      return;
    }
    printHtmlSection(componentRef, "Full & Final Settlement Statement");
  };

  const generateOnePagerPDF = () => {
    if (!showButtonClicked || !Data || Data.length === 0) {
      showSideAlert("Please click 'Show' first to load data", "warning");
      return;
    }
    printHtmlSection(componentRef1, "Full & Final One Pager Payslip");
  };

  const handleInputChange = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setShowButtonClicked(false);
  };

  const handleEmployeeCheckboxChange = (empCode: string, checked: boolean) => {
    setFormData((prev) => {
      const current = Array.isArray(prev.EmpCode) ? prev.EmpCode : [];
      const next = checked
        ? [...current, empCode]
        : current.filter((c) => c !== empCode);
      return { ...prev, EmpCode: next };
    });
    setShowButtonClicked(false);
  };

  const handleSelectAll = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      EmpCode: checked ? empcode.map((e: any) => e.value) : [],
    }));
    setShowButtonClicked(false);
  };

  const filteredEmployees = empcode.filter((emp: any) =>
    emp.label?.toLowerCase().includes(search.toLowerCase())
  );
  const isAllSelected =
    filteredEmployees.length > 0 &&
    filteredEmployees.every((e: any) => formData.EmpCode?.includes(e.value));

  const AdjustmentModal = () => {
    const [gratuityType, setGratuityType] = useState<"percentage" | "fixed">(
      "percentage"
    );
    const [gratuityPct, setGratuityPct] = useState<number>(0);
    const [gratuityFixedAmount, setGratuityFixedAmount] = useState<number>(0);

    const [bonusType, setBonusType] = useState<"percentage" | "fixed">(
      "percentage"
    );
    const [bonusPct, setBonusPct] = useState<number>(0);
    const [bonusFixedAmount, setBonusFixedAmount] = useState<number>(0);

    const [leaveEncashmentDays, setLeaveEncashmentDays] = useState<number>(0);
    const [leaveEncashmentDaysInMonth, setLeaveEncashmentDaysInMonth] =
      useState<number>(30);
    const [customItems, setCustomItems] = useState<CustomAdjustment[]>([]);
    const [saving, setSaving] = useState(false);

    const isFirstLoadRef = useRef<boolean>(true);
    const [includeGratuity, setIncludeGratuity] = useState<boolean>(true);
    const [includeBonus, setIncludeBonus] = useState<boolean>(true);
    const [includeLeaveEncashment, setIncludeLeaveEncashment] =
      useState<boolean>(true);
    const [includeCustom, setIncludeCustom] = useState<boolean>(true);

    const gratuityKeys = useMemo(() => {
      if (!policy?.gratuity_wage_base) return [];
      return policy.gratuity_wage_base
        .split(/[\+,]/)
        .map((s: string) => s.trim());
    }, [policy]);

    const bonusKeys = useMemo(() => {
      if (!policy?.bonus_wage_base) return [];
      return policy.bonus_wage_base
        .split(/[\+,]/)
        .map((s: string) => s.trim());
    }, [policy]);

    const leaveEncashmentKeys = useMemo(() => {
      if (!policy?.leave_encash_wage_base) return [];
      return policy.leave_encash_wage_base
        .split(/[\+,]/)
        .map((s: string) => s.trim());
    }, [policy]);

    useEffect(() => {
      if (!showAdjustmentModal || !selectedEmployee) return;
      if (!isFirstLoadRef.current) return;

      const hasGratuity =
        selectedEmployee?.Gratuity_Percentage > 0 ||
        selectedEmployee?.Gratuity_Amount > 0;
      const hasBonus =
        selectedEmployee?.Bonus_Percentage > 0 ||
        selectedEmployee?.Bonus_Amount > 0;
      const hasLeaveEncashment =
        selectedEmployee?.Leave_Encashment_Days > 0 ||
        selectedEmployee?.Leave_Encashment_Amount > 0;

      setIncludeGratuity(hasGratuity || !!policy?.gratuity_applicable);
      setIncludeBonus(hasBonus || !!policy?.bonus_applicable);
      setIncludeLeaveEncashment(
        hasLeaveEncashment || !!policy?.leave_encashment_applicable
      );

      const gratuityPctFromPolicy = policy?.gratuity_percentage
        ? parseFloat(policy.gratuity_percentage)
        : 0;
      const bonusPctFromPolicy = policy?.bonus_percentage
        ? parseFloat(policy.bonus_percentage)
        : 0;
      const maxDaysFromPolicy = policy?.leave_encash_max_days_year
        ? parseFloat(policy.leave_encash_max_days_year)
        : 0;
      const daysInMonthFromPolicy = policy?.leave_encash_days_in_month
        ? parseFloat(policy.leave_encash_days_in_month)
        : 30;

      if (selectedEmployee?.Gratuity_Amount > 0) {
        setGratuityType("fixed");
        setGratuityFixedAmount(Number(selectedEmployee.Gratuity_Amount));
        setGratuityPct(0);
      } else if (selectedEmployee?.Gratuity_Percentage > 0) {
        setGratuityType("percentage");
        setGratuityPct(Number(selectedEmployee.Gratuity_Percentage));
        setGratuityFixedAmount(0);
      } else {
        setGratuityType("percentage");
        setGratuityPct(gratuityPctFromPolicy);
        setGratuityFixedAmount(0);
      }

      if (selectedEmployee?.Bonus_Amount > 0) {
        setBonusType("fixed");
        setBonusFixedAmount(Number(selectedEmployee.Bonus_Amount));
        setBonusPct(0);
      } else if (selectedEmployee?.Bonus_Percentage > 0) {
        setBonusType("percentage");
        setBonusPct(Number(selectedEmployee.Bonus_Percentage));
        setBonusFixedAmount(0);
      } else {
        setBonusType("percentage");
        setBonusPct(bonusPctFromPolicy);
        setBonusFixedAmount(0);
      }

      setLeaveEncashmentDays(
        selectedEmployee?.Leave_Encashment_Days > 0
          ? Number(selectedEmployee.Leave_Encashment_Days)
          : maxDaysFromPolicy
      );

      setLeaveEncashmentDaysInMonth(
        selectedEmployee?.Leave_Encashment_Days_In_Month > 0
          ? Number(selectedEmployee.Leave_Encashment_Days_In_Month)
          : daysInMonthFromPolicy
      );

      let restored: CustomAdjustment[] = [];
      if (selectedEmployee?.Custom_Adjustments) {
        try {
          const parsed = JSON.parse(selectedEmployee.Custom_Adjustments);
          if (Array.isArray(parsed) && parsed.length > 0) {
            restored = parsed;
            setIncludeCustom(true);
          } else {
            setIncludeCustom(false);
          }
        } catch {
          restored = [];
          setIncludeCustom(false);
        }
      } else {
        setIncludeCustom(false);
      }
      setCustomItems(restored);
      isFirstLoadRef.current = false;
    }, [showAdjustmentModal, selectedEmployee, policy]);

    useEffect(() => {
      if (!showAdjustmentModal) {
        isFirstLoadRef.current = true;
      }
    }, [showAdjustmentModal]);

    const gratuityBase = useMemo(
      () => sumWageBase(selectedEmployee, gratuityKeys),
      [selectedEmployee, gratuityKeys]
    );
    const gratuityAmount = useMemo(() => {
      if (gratuityType === "fixed") return gratuityFixedAmount;
      return (
        Math.round(((gratuityBase * (gratuityPct || 0)) / 100) * 100) / 100
      );
    }, [gratuityBase, gratuityPct, gratuityType, gratuityFixedAmount]);

    const bonusBase = useMemo(
      () => sumWageBase(selectedEmployee, bonusKeys),
      [selectedEmployee, bonusKeys]
    );
    const bonusAmount = useMemo(() => {
      if (bonusType === "fixed") return bonusFixedAmount;
      return Math.round(((bonusBase * (bonusPct || 0)) / 100) * 100) / 100;
    }, [bonusBase, bonusPct, bonusType, bonusFixedAmount]);

    const leaveEncashmentBase = useMemo(
      () => sumWageBase(selectedEmployee, leaveEncashmentKeys),
      [selectedEmployee, leaveEncashmentKeys]
    );
    const leaveEncashmentAmount = useMemo(() => {
      const dailyWage =
        leaveEncashmentBase / (leaveEncashmentDaysInMonth || 30);
      return Math.round(dailyWage * leaveEncashmentDays * 100) / 100;
    }, [leaveEncashmentBase, leaveEncashmentDays, leaveEncashmentDaysInMonth]);

    const addCustomItem = () => {
      setCustomItems((prev) => [
        ...prev,
        {
          id: `c_${Date.now()}_${prev.length}`,
          name: "",
          type: "earning",
          valueType: "amount",
          appliedOn: [],
          value: 0,
          amount: 0,
        },
      ]);
      setIncludeCustom(true);
    };

    const updateCustomItem = (
      id: string,
      patch: Partial<CustomAdjustment>
    ) => {
      setCustomItems((prev) =>
        prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
      );
    };

    const removeCustomItem = (id: string) => {
      setCustomItems((prev) => prev.filter((it) => it.id !== id));
    };

    const toggleAppliedOn = (id: string, key: string) => {
      setCustomItems((prev) =>
        prev.map((it) => {
          if (it.id !== id) return it;
          const has = it.appliedOn.includes(key);
          return {
            ...it,
            appliedOn: has
              ? it.appliedOn.filter((k) => k !== key)
              : [...it.appliedOn, key],
          };
        })
      );
    };

    const handleSave = async () => {
      setSaving(true);
      try {
        const finalCustomItems = customItems
          .filter((it) => it.name.trim())
          .map((it) => ({
            ...it,
            amount: computeCustomAmount(it, selectedEmployee),
          }));

        await saveAdjustment({
          Gratuity_Percentage:
            includeGratuity && gratuityType === "percentage" ? gratuityPct : 0,
          Gratuity_WageBase:
            includeGratuity && gratuityType === "percentage"
              ? gratuityKeys.join(",")
              : null,
          Gratuity_Amount:
            includeGratuity && policy?.gratuity_applicable
              ? gratuityAmount
              : 0,
          Bonus_Percentage:
            includeBonus && bonusType === "percentage" ? bonusPct : 0,
          Bonus_WageBase:
            includeBonus && bonusType === "percentage"
              ? bonusKeys.join(",")
              : null,
          Bonus_Amount:
            includeBonus && policy?.bonus_applicable ? bonusAmount : 0,
          Leave_Encashment_Days: includeLeaveEncashment
            ? leaveEncashmentDays
            : 0,
          Leave_Encashment_Days_In_Month: includeLeaveEncashment
            ? leaveEncashmentDaysInMonth
            : 30,
          Leave_Encashment_Percentage: 0,
          Leave_Encashment_WageBase: includeLeaveEncashment
            ? leaveEncashmentKeys.join(",")
            : null,
          Leave_Encashment_Amount:
            includeLeaveEncashment && policy?.leave_encashment_applicable
              ? leaveEncashmentAmount
              : 0,
          CustomAdjustments: includeCustom ? finalCustomItems : [],
        });
        setShowAdjustmentModal(false);
      } finally {
        setSaving(false);
      }
    };

    if (!showAdjustmentModal || !selectedEmployee) return null;

    return (
      <Dialog
        open={showAdjustmentModal}
        onOpenChange={(val) => !val && setShowAdjustmentModal(false)}
      >
        <DialogContent className="w-[95vw] max-w-5xl max-h-[90vh] overflow-y-auto p-0 rounded-2xl">
          <DialogHeader className="bg-slate-900 dark:bg-slate-950 px-5 py-4 rounded-t-2xl sticky top-0 z-10">
            <DialogTitle className="text-white text-lg font-bold flex items-center gap-2.5">
              <MdAttachFile className="text-indigo-400" />
              Adjustment Details — {selectedEmployee["Employee Name"]} (
              {selectedEmployee["Employee Code"]})
            </DialogTitle>
          </DialogHeader>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Employee Info Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm">
              <div>
                <span className="text-slate-400 block text-xs">Emp Code</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {selectedEmployee["Employee Code"]}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Department</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {selectedEmployee.Department || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">
                  Designation
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {selectedEmployee.Designation || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Branch</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {selectedEmployee.Branch || "N/A"}
                </span>
              </div>
            </div>

            {/* Gratuity */}
            {policy?.gratuity_applicable && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <AButton
                      type="button"
                      variant={includeGratuity ? "primary" : "outline"}
                      size="sm"
                      onClick={() => setIncludeGratuity(!includeGratuity)}
                      className="!h-8 !px-3 !text-xs !rounded-lg"
                    >
                      {includeGratuity ? "Gratuity: Active" : "Gratuity: Off"}
                    </AButton>
                  </div>
                  <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                    ₹ {includeGratuity ? gratuityAmount.toFixed(2) : "0.00"}
                  </span>
                </div>
                {includeGratuity && (
                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex gap-2">
                      <AButton
                        type="button"
                        variant={
                          gratuityType === "percentage" ? "primary" : "outline"
                        }
                        size="sm"
                        onClick={() => setGratuityType("percentage")}
                        className="!h-8 !px-3 !text-xs !rounded-lg"
                      >
                        Percentage (%)
                      </AButton>
                      <AButton
                        type="button"
                        variant={
                          gratuityType === "fixed" ? "primary" : "outline"
                        }
                        size="sm"
                        onClick={() => setGratuityType("fixed")}
                        className="!h-8 !px-3 !text-xs !rounded-lg"
                      >
                        Fixed Amount (₹)
                      </AButton>
                    </div>
                    {gratuityType === "percentage" ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-slate-500 mb-1 block">
                            Applied On
                          </label>
                          <div className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center text-xs font-semibold">
                            {gratuityKeys
                              .map(
                                (k: string) =>
                                  WAGE_BASE_OPTIONS.find((o) => o.key === k)
                                    ?.label || k
                              )
                              .join(" + ") || "—"}
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-slate-500 mb-1 block">
                            Percentage (%)
                          </label>
                          <Einput
                            name="gratuityPct"
                            type="number"
                            value={String(gratuityPct)}
                            handleInputChange={(_: any, v: any) =>
                              setGratuityPct(parseFloat(v) || 0)
                            }
                            className="!h-10 !rounded-lg !text-sm"
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">
                          Fixed Amount (₹)
                        </label>
                        <Einput
                          name="gratuityFixedAmount"
                          type="number"
                          value={String(gratuityFixedAmount)}
                          handleInputChange={(_: any, v: any) =>
                            setGratuityFixedAmount(parseFloat(v) || 0)
                          }
                          className="!h-10 !rounded-lg !text-sm"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Bonus */}
            {policy?.bonus_applicable && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <AButton
                    type="button"
                    variant={includeBonus ? "primary" : "outline"}
                    size="sm"
                    onClick={() => setIncludeBonus(!includeBonus)}
                    className="!h-8 !px-3 !text-xs !rounded-lg"
                  >
                    {includeBonus ? "Bonus: Active" : "Bonus: Off"}
                  </AButton>
                  <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    ₹ {includeBonus ? bonusAmount.toFixed(2) : "0.00"}
                  </span>
                </div>
                {includeBonus && (
                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex gap-2">
                      <AButton
                        type="button"
                        variant={
                          bonusType === "percentage" ? "primary" : "outline"
                        }
                        size="sm"
                        onClick={() => setBonusType("percentage")}
                        className="!h-8 !px-3 !text-xs !rounded-lg"
                      >
                        Percentage (%)
                      </AButton>
                      <AButton
                        type="button"
                        variant={bonusType === "fixed" ? "primary" : "outline"}
                        size="sm"
                        onClick={() => setBonusType("fixed")}
                        className="!h-8 !px-3 !text-xs !rounded-lg"
                      >
                        Fixed Amount (₹)
                      </AButton>
                    </div>
                    {bonusType === "percentage" ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-slate-500 mb-1 block">
                            Applied On
                          </label>
                          <div className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center text-xs font-semibold">
                            {bonusKeys
                              .map(
                                (k: string) =>
                                  WAGE_BASE_OPTIONS.find((o) => o.key === k)
                                    ?.label || k
                              )
                              .join(" + ") || "—"}
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-slate-500 mb-1 block">
                            Percentage (%)
                          </label>
                          <Einput
                            name="bonusPct"
                            type="number"
                            value={String(bonusPct)}
                            handleInputChange={(_: any, v: any) =>
                              setBonusPct(parseFloat(v) || 0)
                            }
                            className="!h-10 !rounded-lg !text-sm"
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">
                          Fixed Amount (₹)
                        </label>
                        <Einput
                          name="bonusFixedAmount"
                          type="number"
                          value={String(bonusFixedAmount)}
                          handleInputChange={(_: any, v: any) =>
                            setBonusFixedAmount(parseFloat(v) || 0)
                          }
                          className="!h-10 !rounded-lg !text-sm"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Leave Encashment */}
            {policy?.leave_encashment_applicable && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <AButton
                    type="button"
                    variant={includeLeaveEncashment ? "primary" : "outline"}
                    size="sm"
                    onClick={() =>
                      setIncludeLeaveEncashment(!includeLeaveEncashment)
                    }
                    className="!h-8 !px-3 !text-xs !rounded-lg"
                  >
                    {includeLeaveEncashment
                      ? "Leave Encashment: Active"
                      : "Leave Encashment: Off"}
                  </AButton>
                  <span className="text-lg font-bold text-[#B45309] dark:text-[#fbbf24]">
                    ₹{" "}
                    {includeLeaveEncashment
                      ? leaveEncashmentAmount.toFixed(2)
                      : "0.00"}
                  </span>
                </div>
                {includeLeaveEncashment && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <label className="text-xs text-slate-500 mb-1 block">
                        Applied On
                      </label>
                      <div className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center text-xs font-semibold">
                        {leaveEncashmentKeys
                          .map(
                            (k: string) =>
                              WAGE_BASE_OPTIONS.find((o) => o.key === k)
                                ?.label || k
                          )
                          .join(" + ") || "—"}
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-slate-500 mb-1 block">
                        Days in Month
                      </label>
                      <Einput
                        name="leaveEncashmentDaysInMonth"
                        type="number"
                        value={String(leaveEncashmentDaysInMonth)}
                        handleInputChange={(_: any, v: any) =>
                          setLeaveEncashmentDaysInMonth(parseFloat(v) || 30)
                        }
                        className="!h-10 !rounded-lg !text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500 mb-1 block">
                        Unused Leave Days
                      </label>
                      <Einput
                        name="leaveEncashmentDays"
                        type="number"
                        value={String(leaveEncashmentDays)}
                        handleInputChange={(_: any, v: any) =>
                          setLeaveEncashmentDays(parseFloat(v) || 0)
                        }
                        className="!h-10 !rounded-lg !text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Custom Items */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <AButton
                  type="button"
                  variant={includeCustom ? "primary" : "outline"}
                  size="sm"
                  onClick={() => setIncludeCustom(!includeCustom)}
                  className="!h-8 !px-3 !text-xs !rounded-lg"
                >
                  {includeCustom ? "Custom Items: Active" : "Custom Items: Off"}
                </AButton>
                {includeCustom && (
                  <AButton
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addCustomItem}
                    className="!h-8 !px-3 !text-xs !rounded-lg"
                  >
                    + Add Item
                  </AButton>
                )}
              </div>

              {includeCustom && customItems.length > 0 && (
                <div className="space-y-3 pt-2">
                  {customItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                        <div className="sm:col-span-3">
                          <label className="text-xs text-slate-500 mb-1 block">
                            Item Name
                          </label>
                          <Einput
                            name={`name_${item.id}`}
                            type="text"
                            value={item.name}
                            placeholder="Enter item name"
                            handleInputChange={(_: any, v: any) =>
                              updateCustomItem(item.id, { name: String(v) })
                            }
                            className="!h-9 !rounded-lg !text-xs"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-xs text-slate-500 mb-1 block">
                            Type
                          </label>
                          <Eselect
                            name={`type_${item.id}`}
                            option={[
                              { value: "earning", label: "Earning" },
                              { value: "deduction", label: "Deduction" },
                            ]}
                            initialValue={item.type}
                            handleInputChange={(_: any, v: any) =>
                              updateCustomItem(item.id, {
                                type: (v as any) || "earning",
                              })
                            }
                            className="!h-9 !rounded-lg !text-xs"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-xs text-slate-500 mb-1 block">
                            Value Type
                          </label>
                          <Eselect
                            name={`vtype_${item.id}`}
                            option={[
                              { value: "amount", label: "Fixed Amount" },
                              { value: "percentage", label: "% of Applied" },
                            ]}
                            initialValue={item.valueType}
                            handleInputChange={(_: any, v: any) =>
                              updateCustomItem(item.id, {
                                valueType: (v as any) || "amount",
                              })
                            }
                            className="!h-9 !rounded-lg !text-xs"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-xs text-slate-500 mb-1 block">
                            {item.valueType === "percentage" ? "%" : "Amount"}
                          </label>
                          <Einput
                            name={`val_${item.id}`}
                            type="number"
                            value={String(item.value)}
                            handleInputChange={(_: any, v: any) =>
                              updateCustomItem(item.id, {
                                value: parseFloat(v) || 0,
                              })
                            }
                            className="!h-9 !rounded-lg !text-xs"
                          />
                        </div>
                        <div className="sm:col-span-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          ₹{" "}
                          {computeCustomAmount(item, selectedEmployee).toFixed(
                            2
                          )}
                        </div>
                        <div className="sm:col-span-1">
                          <AButton
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeCustomItem(item.id)}
                            className="!h-9 !px-2.5 !text-xs !text-rose-600 !border-rose-300"
                          >
                            Remove
                          </AButton>
                        </div>
                      </div>

                      {item.valueType === "percentage" && (
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                          {WAGE_BASE_OPTIONS.map((opt) => {
                            const checked = item.appliedOn.includes(opt.key);
                            return (
                              <AButton
                                key={opt.key}
                                type="button"
                                variant={checked ? "primary" : "outline"}
                                size="sm"
                                onClick={() =>
                                  toggleAppliedOn(item.id, opt.key)
                                }
                                className="!h-7 !px-2.5 !text-[11px] !rounded-full"
                              >
                                {opt.label}
                              </AButton>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <AButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAdjustmentModal(false)}
                className="!h-10 !px-4 !text-sm !rounded-lg cursor-pointer"
              >
                Cancel
              </AButton>
              <AButton
                type="button"
                variant="primary"
                size="sm"
                onClick={handleSave}
                disabled={saving}
                className="!h-10 !px-5 !text-sm !rounded-lg !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
              >
                {saving
                  ? "Saving..."
                  : selectedEmployee?.Gratuity_Percentage
                  ? "Update Adjustment"
                  : "Save Adjustment"}
              </AButton>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="min-w-0">
        <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
          <FaUsers className="text-indigo-600 dark:text-indigo-400 text-2xl" />
          Full &amp; Final Settlement
        </h1>
        <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
          Calculate, adjust, and print Full &amp; Final settlement statements.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        {!navFormData?.ffPrefill && (
          <AButton
            type="button"
            variant={activeTab === "filter" ? "primary" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("filter")}
            className={`!h-9 !px-4 !text-xs sm:!text-sm !rounded-lg cursor-pointer ${
              activeTab === "filter"
                ? "!bg-[#4338CA] !text-white"
                : "!text-slate-600 dark:!text-slate-300"
            }`}
          >
            <Filter className="w-3.5 h-3.5 mr-1.5" />
            Filters
          </AButton>
        )}
        <AButton
          type="button"
          variant={activeTab === "data" ? "primary" : "ghost"}
          size="sm"
          disabled={!showButtonClicked && !navFormData?.ffPrefill}
          onClick={() => setActiveTab("data")}
          className={`!h-9 !px-4 !text-xs sm:!text-sm !rounded-lg cursor-pointer ${
            activeTab === "data"
              ? "!bg-[#4338CA] !text-white"
              : "!text-slate-600 dark:!text-slate-300"
          }`}
        >
          <TableIcon className="w-3.5 h-3.5 mr-1.5" />
          Payslip Data
          {Data && Data.length > 0 && (
            <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[11px] bg-white/20">
              {Data.length}
            </span>
          )}
        </AButton>
      </div>

      {/* Filter Tab */}
      {activeTab === "filter" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-end">
              <div>
                <label className="text-[12px] text-slate-500 dark:text-slate-400 mb-1.5 block">
                  Month <span className="text-rose-500">*</span>
                </label>
                <Eselect
                  name="Month"
                  option={MONTH_OPTIONS}
                  initialValue={formData.Month}
                  handleInputChange={handleInputChange}
                  placeholder="Select Month"
                  className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
                />
              </div>

              <div>
                <label className="text-[12px] text-slate-500 dark:text-slate-400 mb-1.5 block">
                  Year <span className="text-rose-500">*</span>
                </label>
                <Eselect
                  name="Year"
                  option={YearOptions}
                  initialValue={formData.Year}
                  handleInputChange={handleInputChange}
                  placeholder="Select Year"
                  className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
                />
              </div>

              <div>
                <label className="text-[12px] text-slate-500 dark:text-slate-400 mb-1.5 block">
                  Location
                </label>
                <Eselect
                  name="loc_code"
                  option={loc_code}
                  initialValue={formData.loc_code}
                  handleInputChange={handleInputChange}
                  placeholder="All Locations"
                  className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
                />
              </div>

              <div>
                <AButton
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={PaySlip}
                  className="w-full !h-11 !px-5 !text-sm !rounded-lg justify-center !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
                >
                  Show
                </AButton>
              </div>
            </div>
          </div>

          {/* Employee Selection Card */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <AButton
                  type="button"
                  variant={isAllSelected ? "primary" : "outline"}
                  size="sm"
                  onClick={() => handleSelectAll(!isAllSelected)}
                  className="!h-8 !px-3 !text-xs !rounded-lg cursor-pointer"
                >
                  {isAllSelected ? "Unselect All" : "Select All"}
                </AButton>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  Employees ({filteredEmployees.length})
                </span>
              </div>

              <div className="w-full sm:w-64">
                <Einput
                  name="search"
                  type="text"
                  value={search}
                  placeholder="Search employee..."
                  handleInputChange={(_: any, v: any) =>
                    setSearch(String(v || ""))
                  }
                  className="!h-9 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
                />
              </div>
            </div>

            {filteredEmployees.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No employees found
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {filteredEmployees.map((emp: any) => {
                  const isChecked =
                    formData.EmpCode?.includes(emp.value) || false;
                  return (
                    <AButton
                      key={emp.value}
                      type="button"
                      variant={isChecked ? "primary" : "outline"}
                      size="sm"
                      onClick={() =>
                        handleEmployeeCheckboxChange(emp.value, !isChecked)
                      }
                      className={`!h-auto !py-2 !px-3 !text-md !rounded-lg justify-start text-left truncate cursor-pointer ${
                        isChecked
                          ? "!bg-indigo-600/10 !text-indigo-700 dark:!text-indigo-300 !border-indigo-500"
                          : "!text-slate-700 dark:!text-slate-300"
                      }`}
                    >
                      <span className="truncate">{emp.label}</span>
                    </AButton>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Data Tab (Matching Screenshot Card Layout) */}
      {activeTab === "data" && (
        <div ref={dataSectionRef} className="space-y-4">
          {!isLoading && showButtonClicked && Data && Data.length > 0 && (
            <>
              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <AButton
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={generatePDF}
                  className="!h-9 !px-3.5 !text-xs sm:!text-sm !rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Print / Save PDF
                </AButton>
                <AButton
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={generateOnePagerPDF}
                  className="!h-9 !px-3.5 !text-xs sm:!text-sm !rounded-lg cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 mr-1.5" />
                  One Pager PDF
                </AButton>
                <AButton
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab("filter")}
                  className="!h-9 !px-3.5 !text-xs sm:!text-sm !rounded-lg cursor-pointer"
                >
                  Back to Filters
                </AButton>
              </div>

              <div ref={componentRef} className="space-y-5">
                {Data.map((employeeData: any, index: number) => {
                  const earnings = employeeData?.earnings || [];
                  const deductions = employeeData?.deductions || [];
                  const totalEarnings = earnings.reduce(
                    (sum: number, item: any) =>
                      sum + Number(item.amount || 0),
                    0
                  );
                  const totalDeductions = deductions.reduce(
                    (sum: number, item: any) =>
                      sum + Number(item.amount || 0),
                    0
                  );
                  const finalSettlement = totalEarnings - totalDeductions;
                  const monthName =
                    MONTH_OPTIONS.find((m) => m.value === formData.Month)
                      ?.label || "";

                  return (
                    <div
                      key={index}
                      className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4"
                    >
                      {/* Top Header */}
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            FULL &amp; FINAL SETTLEMENT ·{" "}
                            {monthName.toUpperCase()} {formData.Year}
                          </p>
                          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                            {employeeData["Employee Name"]}
                          </h2>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {employeeData["Employee Code"]} ·{" "}
                            {employeeData.Designation || "—"} ·{" "}
                            {employeeData.Department || "—"} ·{" "}
                            {employeeData.Branch || "—"}
                          </p>
                        </div>

                        <AButton
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setSelectedEmployee(employeeData);
                            setShowAdjustmentModal(true);
                          }}
                          className="!h-9 !px-4 !text-xs sm:!text-sm !rounded-lg !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
                        >
                          Add Adjustment
                        </AButton>
                      </div>

                      {/* Info Strip */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 text-xs sm:text-sm">
                        <div>
                          <span className="text-slate-400 block text-xs">
                            Joining date
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {formatDate(employeeData["Joining Date"])}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-xs">
                            Last working day
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {formatDate(employeeData["Last Working Date"])}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-xs">
                            Paid days
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                            {employeeData["Days Paid"] || "N/A"}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-xs">
                            LOP days
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                            {employeeData.LEAVEVALUE || 0}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-xs">
                            PF / ESI
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {employeeData.pfnumber || "N/A"}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-xs">
                            Bank account
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {employeeData["Account No"] || "N/A"}
                          </span>
                        </div>
                      </div>

                      {/* Earnings vs Deductions */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            EARNINGS
                          </p>
                          <div className="space-y-1.5 text-sm">
                            {earnings.map((e: any, i: number) => (
                              <div
                                key={i}
                                className="flex items-center justify-between"
                              >
                                <span className="text-slate-700 dark:text-slate-300">
                                  {e.head}
                                </span>
                                <span className="font-medium tabular-nums">
                                  ₹ {Number(e.amount || 0).toFixed(2)}
                                </span>
                              </div>
                            ))}
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between font-bold text-slate-900 dark:text-white">
                              <span>Total earnings</span>
                              <span className="tabular-nums">
                                ₹ {totalEarnings.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            DEDUCTIONS &amp; RECOVERIES
                          </p>
                          <div className="space-y-1.5 text-sm">
                            {deductions.map((d: any, i: number) => (
                              <div
                                key={i}
                                className="flex items-center justify-between"
                              >
                                <span className="text-slate-700 dark:text-slate-300">
                                  {d.head}
                                </span>
                                <span className="font-medium text-rose-600 dark:text-rose-400 tabular-nums">
                                  ₹ {Number(d.amount || 0).toFixed(2)}
                                </span>
                              </div>
                            ))}
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between font-bold text-rose-600 dark:text-rose-400">
                              <span>Total deductions</span>
                              <span className="tabular-nums">
                                ₹ {totalDeductions.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Net Payable Banner */}
                      <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/40 p-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            Net payable · Total Service:{" "}
                            {calculateService(
                              employeeData["Joining Date"],
                              employeeData["Last Working Date"]
                            )}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                            Rupees{" "}
                            {amountInWords(Math.round(finalSettlement))}
                          </p>
                        </div>
                        <div className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums">
                          ₹ {finalSettlement.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {!isLoading &&
            showButtonClicked &&
            (!Data || Data.length === 0) && (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
                <FaFileAlt className="text-4xl text-slate-300 mx-auto" />
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  No data found for the selected employees.
                </p>
                {navFormData?.ffPrefill && (
                  <AButton
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActiveTab("filter");
                      setNavFormData((prev: any) => ({
                        ...prev,
                        ffPrefill: false,
                      }));
                    }}
                  >
                    Go back to filter
                  </AButton>
                )}
              </div>
            )}
        </div>
      )}

      <AdjustmentModal />

      {/* One Pager Print Layout (Hidden) */}
      {showButtonClicked && Data && Data.length > 0 && (
        <div ref={componentRef1} className="hidden">
          {Data.map((employeeData: any, index: number) => {
            const employeeEarnings = [...(employeeData?.earnings || [])];
            const employeeDeductions = [...(employeeData?.deductions || [])];
            const hasHead = (array: any[], headName: string) =>
              array.some((item) =>
                item.head?.toLowerCase().includes(headName.toLowerCase())
              );

            if (
              employeeData.Bonus_Payable > 0 &&
              !hasHead(employeeEarnings, "bonus")
            ) {
              employeeEarnings.push({
                head: "Bonus Payable",
                amount: Number(employeeData.Bonus_Payable),
              });
            }
            if (
              employeeData.Notice_Pay_Lieu > 0 &&
              !hasHead(employeeEarnings, "notice pay lieu")
            ) {
              employeeEarnings.push({
                head: "Salary in Lieu of Notice",
                amount: Number(employeeData.Notice_Pay_Lieu),
              });
            }
            if (
              employeeData.Other_Payable > 0 &&
              !hasHead(employeeEarnings, "other payable")
            ) {
              employeeEarnings.push({
                head: "Other Payable",
                amount: Number(employeeData.Other_Payable),
              });
            }
            if (
              employeeData.Other_Outstanding > 0 &&
              !hasHead(employeeDeductions, "other outstanding")
            ) {
              employeeDeductions.push({
                head: "Other Outstanding Recoverable",
                amount: Number(employeeData.Other_Outstanding),
              });
            }
            if (
              employeeData.Notice_Pay_Deduction > 0 &&
              !hasHead(employeeDeductions, "notice pay")
            ) {
              employeeDeductions.push({
                head: "Notice Pay Deduction",
                amount: Number(employeeData.Notice_Pay_Deduction),
              });
            }

            const totalEarnings = employeeEarnings
              .filter((e) => Number(e.amount) > 0)
              .reduce((sum, e) => sum + Number(e.amount), 0);
            const totalDeductions = employeeDeductions
              .filter((d) => Number(d.amount) > 0)
              .reduce((sum, d) => sum + Number(d.amount), 0);
            const finalSettlement = totalEarnings - totalDeductions;

            return (
              <div key={index} className="box">
                <div style={{ textAlign: "center", marginBottom: "10px" }}>
                  <p style={{ fontSize: "15px", fontWeight: "bold", margin: 0 }}>
                    {data1.comp_name || companyName}
                  </p>
                  <p style={{ fontSize: "10px", margin: "4px 0" }}>
                    {data1.Godw_Add1 || ""} {data1.Godw_Add2 || ""}{" "}
                    {data1.Godw_Add3 || ""}
                  </p>
                  <p style={{ fontSize: "12px", fontWeight: "bold" }}>
                    Full &amp; Final Payslip for{" "}
                    {employeeData?.["Employee Name"]}
                  </p>
                </div>

                <div className="box grid2" style={{ fontSize: "10px" }}>
                  <div>
                    <p>Branch : {employeeData?.Branch}</p>
                    <p>Designation : {employeeData?.Designation}</p>
                    <p>Employee Name : {employeeData?.["Employee Name"]}</p>
                    <p>
                      Last Working Date :{" "}
                      {formatDate(employeeData?.["Last Working Date"])}
                    </p>
                    <p>Days Worked : {employeeData?.["Days Paid"]}</p>
                    <p>LOP Days : {employeeData?.ABSENTVALUE || 0}</p>
                  </div>
                  <div>
                    <p>Department : {employeeData?.Department}</p>
                    <p>Employee Code : {employeeData?.["Employee Code"]}</p>
                    <p>
                      Date of Joining :{" "}
                      {formatDate(employeeData?.["Joining Date"])}
                    </p>
                    <p>PF Account No. : {employeeData?.pfnumber}</p>
                    <p>UAN Number : {employeeData?.UAN_NO}</p>
                    <p>
                      Bank Account : {employeeData?.["Account No"] || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="grid2">
                  <div className="box" style={{ margin: 0 }}>
                    <div style={{ fontWeight: "bold" }}>Earnings</div>
                    <table>
                      <tbody>
                        {employeeEarnings
                          .filter((e) => Number(e.amount) > 0)
                          .map((e, i) => (
                            <tr key={i}>
                              <td>{e.head}</td>
                              <td style={{ textAlign: "right" }}>
                                {Number(e.amount).toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        <tr>
                          <td>
                            <strong>Total Earnings :</strong>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <strong>{totalEarnings.toFixed(2)}</strong>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="box" style={{ margin: 0 }}>
                    <div style={{ fontWeight: "bold" }}>Deductions</div>
                    <table>
                      <tbody>
                        {employeeDeductions
                          .filter((d) => Number(d.amount) > 0)
                          .map((d, i) => (
                            <tr key={i}>
                              <td>{d.head}</td>
                              <td style={{ textAlign: "right" }}>
                                {Number(d.amount).toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        <tr>
                          <td>
                            <strong>Total Deductions :</strong>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <strong>{totalDeductions.toFixed(2)}</strong>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div
                  className="box"
                  style={{
                    marginTop: "8px",
                    fontWeight: "bold",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>
                    Final Settlement Payable (In words) :{" "}
                    {amountInWords(Math.round(finalSettlement))}
                  </span>
                  <span>
                    Final Settlement Payable : ₹ {finalSettlement.toFixed(2)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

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

