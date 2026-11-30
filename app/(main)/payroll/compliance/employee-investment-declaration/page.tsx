"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { ArrowLeft, ChevronRight, Plus } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import CertificatesUpload, {
  UploadItem,
  UploadValue,
} from "@/components/atoms/CertificateUpload";
import HashloaderComponent from "@/components/Templates/hashloader";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface TDSCalcData {
  Tran_Id: number | null;
  Emp_Code: string;
  Emp_Name: string;
  PAN_No: string | null;
  Designation: string | null;
  BrLocation: string | null;
  Residence: string | null;
  Salaried: string;
  Emp_Add: string | null;
  Landlord_PAN: string;
  PF: number | string | null;
  Age: number | string;
  Inv_01: number | string | null;
  Inv_02: number | string | null;
  Inv_03: number | string | null;
  Inv_04: number | string | null;
  Inv_05: number | string | null;
  Inv_06: number | string | null;
  Inv_07: number | string | null;
  Inv_08: number | string | null;
  Inv_09: number | string | null;
  Inv_10_1: number | string | null;
  Inv_10_2: number | string | null;
  Inv_11: number;
  Inv_12_1: number | string | null;
  Inv_12_2: number | string | null;
  Inv_13_1: number | string | null;
  Inv_13_2: number | string | null;
  Inc_01: number | string | null;
  Inc_02: number | string | null;
  Inc_03: number | string | null;
  Inc_04: number | string | null;
  Inc_05: number | string | null;
  Inc_06: number | string | null;
  Inc_07: number | string | null;
  Inc_08: number | string | null;
  Inc_09: number | string | null;
  Inc_10: number | string | null;
  Inc_11: number | string | null;
  Inc_12: number | string | null;
  Inc_13: number | string | null;
  Inc_14: number | string | null;
  Inc_15: number | string | null;
  Inc_16: number | string | null;
  Inc_17: number | string | null;
  Inc_18: number | string | null;
  Inc_19: number | string | null;
  Inc_20: number | string | null;
  Inc_21: number | string | null;
  Inc_22: number | string | null;
  Inc_23: number | string | null;
  Inc_24: number | string | null;
  Inc_25: number;
  Inc_26: number | string | null;
  Inc_27: number | string | null;
  Inc_28: number | string | null;
  Inc_29: number | string | null;
  Ded_80C_1: number | string;
  Ded_80C_2: number | string | null;
  Ded_80D_1: number | string;
  Ded_80D_2: number | string | null;
  Ded_80G_Head: string | null;
  Ded_80G_1: number | string | null;
  Ded_80G_2: number | string | null;
  Totl_Ded: number | string;
  Net_Inc_1: number | string;
  Net_Inc_2: number | string;
  Tax_Payable: number | string;
  Rebate_87A: number | string;
  Surcharge: number | string;
  Edu_Cess: number | string;
  Totl_Tax: number | string;
  TDS_Deducation: number | string;
  Bal_Tax: number | string;
  FY_Mnth: number;
  Avg_Tds: number | string;
  Loc_Code: string | null;
  USR_Code: number;
  Export_Type: string | null;
  ENTR_DATE: string;
  ENTR_TIME: number;
  MOD_USER: number;
  MOD_DATE: string;
  MOD_TIME: number;
  StandardDed?: string;
  salaryincome?: string;
  totalgrossincome?: string;
  Tax_Slab?: string;
  [key: string]: any;
}

const initialData: TDSCalcData = {
  Tran_Id: null,
  Emp_Code: "",
  Emp_Name: "",
  PAN_No: null,
  Designation: null,
  BrLocation: null,
  Residence: null,
  Salaried: "",
  Emp_Add: null,
  Landlord_PAN: "",
  PF: null,
  Age: 0,
  Inv_01: 0,
  Inv_02: 0,
  Inv_03: 0,
  Inv_04: 0,
  Inv_05: 0,
  Inv_06: 0,
  Inv_07: 0,
  Inv_08: 0,
  Inv_09: 0,
  Inv_10_1: 0,
  Inv_10_2: 0,
  Inv_11: 0,
  Inv_12_1: 0,
  Inv_12_2: 0,
  Inv_13_1: 0,
  Inv_13_2: 0,
  Inc_01: 0,
  Inc_02: 0,
  Inc_03: 0,
  Inc_04: 0,
  Inc_05: 0,
  Inc_06: 0,
  Inc_07: 0,
  Inc_08: 0,
  Inc_09: 0,
  Inc_10: 0,
  Inc_11: 0,
  Inc_12: 0,
  Inc_13: 0,
  Inc_14: 0,
  Inc_15: 0,
  Inc_16: 0,
  Inc_17: 0,
  Inc_18: 0,
  Inc_19: 0,
  Inc_20: 0,
  Inc_21: 0,
  Inc_22: 0,
  Inc_23: 0,
  Inc_24: 0,
  Inc_25: 0,
  Inc_26: 0,
  Inc_27: 0,
  Inc_28: 0,
  Inc_29: 0,
  Ded_80C_1: 0,
  Ded_80C_2: 0,
  Ded_80D_1: 0,
  Ded_80D_2: 0,
  Ded_80G_Head: "0",
  Ded_80G_1: 0,
  Ded_80G_2: 0,
  Totl_Ded: 0,
  Net_Inc_1: 0,
  Net_Inc_2: 0,
  Tax_Payable: 0,
  Rebate_87A: 0,
  Surcharge: 0,
  Edu_Cess: 0,
  Totl_Tax: 0,
  TDS_Deducation: 0,
  Bal_Tax: 0,
  FY_Mnth: 0,
  Avg_Tds: 0,
  Loc_Code: null,
  USR_Code: 0,
  Export_Type: "1",
  ENTR_DATE: "",
  ENTR_TIME: 0,
  MOD_USER: 0,
  MOD_DATE: "",
  MOD_TIME: 0,
  StandardDed: "-70000.00",
  salaryincome: "0.00",
  totalgrossincome: "0.00",
  Tax_Slab: "0",
};

const initialTableDate = [
  { _01: "0.00", _02: "0.00", _03: "0.00", _04: "0.00", _05: "0.00", _06: "0.00", _07: "0.00", _08: "0.00", _09: "0.00", _10: "0.00", _11: "0.00", _12: "0.00", _13: "0.00", _14: "0.00", Month: "Apr", MonthOrder: 4 },
  { _01: "0.00", _02: "0.00", _03: "0.00", _04: "0.00", _05: "0.00", _06: "0.00", _07: "0.00", _08: "0.00", _09: "0.00", _10: "0.00", _11: "0.00", _12: "0.00", _13: "0.00", _14: "0.00", Month: "May", MonthOrder: 5 },
  { _01: "0.00", _02: "0.00", _03: "0.00", _04: "0.00", _05: "0.00", _06: "0.00", _07: "0.00", _08: "0.00", _09: "0.00", _10: "0.00", _11: "0.00", _12: "0.00", _13: "0.00", _14: "0.00", Month: "June", MonthOrder: 6 },
  { _01: "0.00", _02: "0.00", _03: "0.00", _04: "0.00", _05: "0.00", _06: "0.00", _07: "0.00", _08: "0.00", _09: "0.00", _10: "0.00", _11: "0.00", _12: "0.00", _13: "0.00", _14: "0.00", Month: "Jul", MonthOrder: 7 },
  { _01: "0.00", _02: "0.00", _03: "0.00", _04: "0.00", _05: "0.00", _06: "0.00", _07: "0.00", _08: "0.00", _09: "0.00", _10: "0.00", _11: "0.00", _12: "0.00", _13: "0.00", _14: "0.00", Month: "Aug", MonthOrder: 8 },
  { _01: "0.00", _02: "0.00", _03: "0.00", _04: "0.00", _05: "0.00", _06: "0.00", _07: "0.00", _08: "0.00", _09: "0.00", _10: "0.00", _11: "0.00", _12: "0.00", _13: "0.00", _14: "0.00", Month: "Sep", MonthOrder: 9 },
  { _01: "0.00", _02: "0.00", _03: "0.00", _04: "0.00", _05: "0.00", _06: "0.00", _07: "0.00", _08: "0.00", _09: "0.00", _10: "0.00", _11: "0.00", _12: "0.00", _13: "0.00", _14: "0.00", Month: "Oct", MonthOrder: 10 },
  { _01: "0.00", _02: "0.00", _03: "0.00", _04: "0.00", _05: "0.00", _06: "0.00", _07: "0.00", _08: "0.00", _09: "0.00", _10: "0.00", _11: "0.00", _12: "0.00", _13: "0.00", _14: "0.00", Month: "Nov", MonthOrder: 11 },
  { _01: "0.00", _02: "0.00", _03: "0.00", _04: "0.00", _05: "0.00", _06: "0.00", _07: "0.00", _08: "0.00", _09: "0.00", _10: "0.00", _11: "0.00", _12: "0.00", _13: "0.00", _14: "0.00", Month: "Dec", MonthOrder: 12 },
  { _01: "0.00", _02: "0.00", _03: "0.00", _04: "0.00", _05: "0.00", _06: "0.00", _07: "0.00", _08: "0.00", _09: "0.00", _10: "0.00", _11: "0.00", _12: "0.00", _13: "0.00", _14: "0.00", Month: "Jan", MonthOrder: 13 },
  { _01: "0.00", _02: "0.00", _03: "0.00", _04: "0.00", _05: "0.00", _06: "0.00", _07: "0.00", _08: "0.00", _09: "0.00", _10: "0.00", _11: "0.00", _12: "0.00", _13: "0.00", _14: "0.00", Month: "Feb", MonthOrder: 14 },
  { _01: "0.00", _02: "0.00", _03: "0.00", _04: "0.00", _05: "0.00", _06: "0.00", _07: "0.00", _08: "0.00", _09: "0.00", _10: "0.00", _11: "0.00", _12: "0.00", _13: "0.00", _14: "0.00", Month: "Mar", MonthOrder: 15 },
];

const RESIDENCE_OPTIONS = [
  { label: "METRO", value: "METRO" },
  { label: "OTHER", value: "OTHER" },
];

const SALARIED_OPTIONS = [
  { label: "Salaried", value: "Salaried" },
  { label: "Other", value: "Other" },
];

const SECTION_80C_ITEMS = [
  { key: "Inv_01", title: "Provident fund" },
  { key: "Inv_02", title: "LIC paid / other life insurance" },
  { key: "Inv_03", title: "Children's tuition fees" },
  { key: "Inv_05", title: "NSC purchased" },
  { key: "Inv_06", title: "PPF deposit" },
  { key: "Inv_07", title: "Stamp duty on home" },
  { key: "Inv_08", title: "Repayment of home loan (principal)" },
  { key: "Inv_09", title: "Equity linked saving scheme" },
  { key: "Inv_10_1", title: "Others (specify) – 1" },
  { key: "Inv_10_2", title: "Others (specify) – 2" },
];

const getCurrentFinancialYear = () => {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const financialYearStartMonth = 3; // April (0-indexed)
  if (currentDate.getMonth() < financialYearStartMonth) {
    return currentYear - 1;
  }
  return currentYear;
};

function convertTimeToDecimal(date: Date) {
  const [hours, minutes, seconds] = date
    .toTimeString()
    .split(" ")[0]
    .split(":")
    .map(Number);
  return hours + minutes / 60 + seconds / 3600;
}

export default function EmployeeInvestmentDeclarationPage() {
  const user: any = useCurrentUser();

  const [formData, setFormData] = useState<TDSCalcData>(initialData);
  const [tableData, setTableData] = useState(initialTableDate);
  const [locationList, setLocationList] = useState<any[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const startYear = getCurrentFinancialYear();
  const yearvalue = startYear;
  const fyLabel = `FY ${startYear}-${String(startYear + 1).slice(-2)}`;

  // Attachment modal state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [attachmentTitle, setAttachmentTitle] = useState("");
  const [attachmentField, setAttachmentField] = useState("");
  const [uploadFiles, setUploadFiles] = useState<UploadValue>({});

  // ----------------------------------------------------------------------
  // DATA FETCHING
  // ----------------------------------------------------------------------

  const fetchMasters = useCallback(async () => {
    if (!user?.Comp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/all`,
        {},
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        },
      );
      if (Array.isArray(response.data?.Location)) {
        setLocationList(response.data.Location);
      }
    } catch (err) {
      console.error("Error fetching locations:", err);
    }
  }, [user?.Comp_Code, user?.name]);

  const fetchEmployeeTdsData = useCallback(async () => {
    if (!user?.Comp_Code || !user?.EMPCODE) return;
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/tds/employee`,
        { value: user?.EMPCODE, yearvalue: yearvalue },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        },
      );

      if (response.data?.EmpDetails) {
        setFormData((prev) => ({
          ...prev,
          ...response.data.EmpDetails,
        }));
      }

      if (Array.isArray(response.data?.data)) {
        setTableData((prev) => {
          const updatedData = [...prev];
          response.data.data.forEach((newItem: any) => {
            const index = updatedData.findIndex(
              (item) => item.MonthOrder === newItem.MonthOrder,
            );
            if (index !== -1) {
              updatedData[index] = newItem;
            } else {
              updatedData.push(newItem);
            }
          });
          return updatedData;
        });
      }
    } catch (err) {
      console.error("Error fetching TDS details:", err);
    } finally {
      setIsLoading(false);
    }
  }, [user?.Comp_Code, user?.EMPCODE, user?.name, yearvalue]);

  useEffect(() => {
    fetchMasters();
    fetchEmployeeTdsData();
  }, [fetchMasters, fetchEmployeeTdsData]);

  // ----------------------------------------------------------------------
  // TOTALS & CALCULATIONS (PRESERVING EXACT ORIGINAL FORMULAS)
  // ----------------------------------------------------------------------

  const calculateTotals = useCallback(() => {
    const totals: Record<string, string> = {};
    tableData.forEach((row: any) => {
      Object.keys(row).forEach((key) => {
        if (key.startsWith("_")) {
          if (row[key] !== null && row[key] !== undefined) {
            const value =
              parseFloat(String(row[key]).replace(/,/g, "")) || 0;
            const currentTotal = parseFloat(
              String(totals[key] || "0").replace(/,/g, ""),
            );
            totals[key] = (currentTotal + value).toFixed(2);
          }
        }
      });
    });

    Object.keys(totals).forEach((key) => {
      const val = parseFloat(totals[key]);
      totals[key] = val.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    });

    return totals;
  }, [tableData]);

  const totals = useMemo(() => calculateTotals(), [calculateTotals]);

  // 80C Sum
  useEffect(() => {
    const sum =
      (parseFloat(String(formData.Inv_01 || 0)) || 0) +
      (parseFloat(String(formData.Inv_02 || 0)) || 0) +
      (parseFloat(String(formData.Inv_03 || 0)) || 0) +
      (parseFloat(String(formData.Inv_05 || 0)) || 0) +
      (parseFloat(String(formData.Inv_06 || 0)) || 0) +
      (parseFloat(String(formData.Inv_07 || 0)) || 0) +
      (parseFloat(String(formData.Inv_08 || 0)) || 0) +
      (parseFloat(String(formData.Inv_09 || 0)) || 0) +
      (parseFloat(String(formData.Inv_10_2 || 0)) || 0);

    setFormData((prev) => ({
      ...prev,
      Inv_11: sum,
    }));
  }, [
    formData.Inv_01,
    formData.Inv_02,
    formData.Inv_03,
    formData.Inv_05,
    formData.Inv_06,
    formData.Inv_07,
    formData.Inv_08,
    formData.Inv_09,
    formData.Inv_10_2,
  ]);

  // Salary Income
  useEffect(() => {
    const total =
      parseFloat(String(totals._01 || "0").replace(/,/g, "")) +
      (parseFloat(String(totals._02 || "0").replace(/,/g, "")) -
        parseFloat(String(totals._04 || "0").replace(/,/g, ""))) +
      parseFloat(String(totals._05 || "0").replace(/,/g, "")) +
      parseFloat(String(totals._07 || "0").replace(/,/g, "")) +
      parseFloat(String(totals._09 || "0").replace(/,/g, "")) +
      parseFloat(String(totals._08 || "0").replace(/,/g, "")) +
      parseFloat(String(totals._13 || "0").replace(/,/g, "")) +
      parseFloat(String(formData?.StandardDed || "0").replace(/,/g, ""));

    setFormData((prev) => ({
      ...prev,
      salaryincome: total.toFixed(2),
    }));
  }, [
    totals._01,
    totals._02,
    totals._04,
    totals._05,
    totals._07,
    totals._08,
    totals._09,
    totals._13,
    formData?.StandardDed,
  ]);

  // 80D Deductions
  useEffect(() => {
    const ageSelf =
      parseFloat(String(formData.Inv_12_1 ?? "0").replace(/,/g, "")) || 0;
    const amountSelf =
      parseFloat(String(formData.Inv_12_2 ?? "0").replace(/,/g, "")) || 0;
    const ageParents =
      parseFloat(String(formData.Inv_13_1 ?? "0").replace(/,/g, "")) || 0;
    const amountParents =
      parseFloat(String(formData.Inv_13_2 ?? "0").replace(/,/g, "")) || 0;

    const deductionSelf = ageSelf > 60 ? 50000 : 25000;
    const deductionForSelf = Math.min(deductionSelf, amountSelf);

    const deductionParents = ageParents > 60 ? 50000 : 25000;
    const deductionForParents = Math.min(deductionParents, amountParents);

    const totalDeduction = deductionForSelf + deductionForParents;

    setFormData((prev) => ({
      ...prev,
      Ded_80D_1: totalDeduction.toFixed(2),
    }));
  }, [
    formData.Inv_12_1,
    formData.Inv_12_2,
    formData.Inv_13_1,
    formData.Inv_13_2,
  ]);

  // House Property Difference (Inc_25)
  useEffect(() => {
    const inc22 =
      parseFloat(String(formData.Inc_22 ?? "0").replace(/,/g, "")) || 0;
    const inc24 =
      parseFloat(String(formData.Inc_24 ?? "0").replace(/,/g, "")) || 0;

    const difference = inc22 - inc24;
    const inc25 = difference <= -200000 ? -200000 : difference;

    setFormData((prev) => ({
      ...prev,
      Inc_25: Number(inc25.toFixed(2)),
    }));
  }, [formData.Inc_22, formData.Inc_24]);

  // Total Gross Income
  useEffect(() => {
    const salaryincome =
      parseFloat(String(formData.salaryincome ?? "0").replace(/,/g, "")) || 0;
    const inc25 =
      parseFloat(String(formData.Inc_25 ?? "0").replace(/,/g, "")) || 0;
    const inc27 =
      parseFloat(String(formData.Inc_27 ?? "0").replace(/,/g, "")) || 0;

    const totalGrossIncome = salaryincome + inc25 + inc27;

    setFormData((prev) => ({
      ...prev,
      totalgrossincome: totalGrossIncome.toFixed(2),
    }));
  }, [formData.salaryincome, formData.Inc_25, formData.Inc_27]);

  // 80C Cap (Max 150000)
  useEffect(() => {
    const inv11Value =
      parseFloat(String(formData.Inv_11 || "0").replace(/,/g, "")) || 0;
    const threshold = 150000;
    const result = Math.min(inv11Value, threshold);

    setFormData((prev) => ({
      ...prev,
      Ded_80C_1: result.toFixed(2),
    }));
  }, [formData.Inv_11]);

  // Total Deductions (Totl_Ded)
  useEffect(() => {
    const parseValue = (value: any) =>
      parseFloat(String(value ?? "0").replace(/,/g, "")) || 0;

    const ded80G1 = parseValue(formData.Ded_80G_1);
    const totalded = parseValue(formData.Ded_80D_1);
    const ded80C1 = parseValue(formData.Ded_80C_1);

    const totalDeduction = ded80G1 + totalded + ded80C1;

    setFormData((prev) => ({
      ...prev,
      Totl_Ded: totalDeduction.toFixed(2),
    }));
  }, [formData.Ded_80G_1, formData.Ded_80D_1, formData.Ded_80C_1]);

  // Net Taxable Income
  useEffect(() => {
    const parseValue = (value: any) =>
      parseFloat(String(value ?? "0").replace(/,/g, "")) || 0;

    const ded80G1 = parseValue(formData.Totl_Ded);
    const totalded = parseValue(formData.totalgrossincome);
    const totalDeduction = totalded - ded80G1;

    setFormData((prev) => ({
      ...prev,
      Net_Inc_1: totalDeduction.toFixed(2),
      Net_Inc_2: Math.round(totalDeduction).toFixed(2),
    }));
  }, [formData.Totl_Ded, formData.totalgrossincome]);

  // ----------------------------------------------------------------------
  // HANDLERS
  // ----------------------------------------------------------------------

  const handleInputChange = (name: string, value: any) => {
    if (name === "Tax_Slab") {
      if (value === "2") {
        setFormData((prev) => ({
          ...prev,
          StandardDed: "-50000.00",
          [name]: value,
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          StandardDed: "-70000.00",
          [name]: value,
        }));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payloadData = { ...formData };
      payloadData.Loc_Code = user?.branch;
      payloadData.USR_Code = user?.id;
      payloadData.Export_Type = "1";
      const date = new Date();
      payloadData.ENTR_DATE = date.toISOString().split("T")[0];
      payloadData.ENTR_TIME = convertTimeToDecimal(date);

      await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/tds/savetds`,
        { tableData, formData: payloadData, totals },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            token: user?.email,
          },
        },
      );

      Swal.fire({
        icon: "success",
        title: "Declaration Saved Successfully",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
      });

      fetchEmployeeTdsData();
    } catch (err: any) {
      console.error("Save error:", err);
      Swal.fire({
        icon: "error",
        title: "Save Failed",
        text: err?.response?.data?.message || err?.message || "Error saving declaration",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdate = async () => {
    setIsSaving(true);
    try {
      const payloadData = { ...formData };
      payloadData.MOD_USER = user?.id;
      const date = new Date();
      payloadData.MOD_DATE = date.toISOString().split("T")[0];
      payloadData.MOD_TIME = convertTimeToDecimal(date);

      await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/tds/updatetds`,
        { tableData, formData: payloadData, totals },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            token: user?.email,
          },
        },
      );

      Swal.fire({
        icon: "success",
        title: "Declaration Updated Successfully",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
      });

      fetchEmployeeTdsData();
    } catch (err: any) {
      console.error("Update error:", err);
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: err?.response?.data?.message || err?.message || "Error updating declaration",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // ----------------------------------------------------------------------
  // ATTACHMENT MODAL HANDLERS
  // ----------------------------------------------------------------------

  const showDialog = (title: string, fieldKey: string) => {
    setAttachmentTitle(title);
    setAttachmentField(fieldKey);
    const existing = formData[`Image${fieldKey}`] || [];
    const filesMap: UploadValue = {};
    if (Array.isArray(existing)) {
      existing.forEach((url: string, index: number) => {
        filesMap[`doc_${index}`] = url;
      });
    }
    setUploadFiles(filesMap);
    setIsDialogOpen(true);
  };

  const uploadItems: UploadItem[] = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) => ({
        name: `doc_${index}`,
        title: `Proof ${index + 1}`,
        subtitle: "Optional · PDF/JPG/PNG",
      })),
    [],
  );

  const handleUploadFilesChange = async (next: UploadValue) => {
    setUploadFiles(next);
  };

  const handleSaveAttachments = async () => {
    try {
      const fileList: any[] = [];
      for (const [key, item] of Object.entries(uploadFiles)) {
        if (!item) continue;
        if (typeof item === "string") {
          fileList.push(item);
        } else if (item instanceof File) {
          const formdata1 = new FormData();
          formdata1.append("UTD", String(formData?.Emp_Code || ""));
          formdata1.append("name", String(user?.name || ""));
          formdata1.append("Image", item);

          const result = await axios.post(
            `${process.env.NEXT_PUBLIC_URL}/tds/uploadedImage`,
            formdata1,
            {
              headers: {
                compcode: user?.Comp_Code,
                name: user?.name,
                token: user?.email,
              },
            },
          );
          if (result.data) {
            fileList.push(result.data);
          }
        }
      }

      await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/tds/UpdateEmpdocs`,
        {
          attachment: fileList,
          value: attachmentField,
          empcode: formData?.Emp_Code,
          name: user?.name,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            token: user?.email,
          },
        },
      );

      const imageKey = `Image${attachmentField}`;
      setFormData((prev) => ({
        ...prev,
        [imageKey]: fileList,
      }));

      Swal.fire({
        icon: "success",
        title: "Proof Uploaded Successfully",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 1800,
      });

      setIsDialogOpen(false);
    } catch (err: any) {
      console.error("Attachment upload error:", err);
      Swal.fire({
        icon: "error",
        title: "Upload Failed",
        text: err?.message || "Failed to save attachment",
      });
    }
  };

  const locationOptions = useMemo(() => {
    if (!Array.isArray(locationList)) return [];
    return locationList.map((loc: any) => ({
      value: String(loc.Loc_Code ?? loc.value ?? loc.code ?? loc),
      label: String(loc.Loc_Name ?? loc.label ?? loc.name ?? loc),
    }));
  }, [locationList]);

  const claimed80C = Number(formData.Ded_80C_1 || 0);
  const remaining80C = Math.max(0, 150000 - claimed80C);

  return (
    <div className="min-h-screen space-y-4 p-4 lg:p-6 bg-[#f8fafc] dark:bg-slate-950">
      {/* ---------------------------------------------------------------- */}
      {/* TOP HEADER */}
      {/* ---------------------------------------------------------------- */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
         

          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Investment Self Declaration
            </h1>
            <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-0.5 text-md font-semibold text-indigo-700 border border-indigo-200/60 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800">
              {fyLabel}
            </span>
            <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-0.5 text-md font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {formData.Tran_Id ? "Submitted" : "Draft"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <AButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.history.back()}
            icon={<ArrowLeft size={14} />}
            className="!h-9 rounded-lg text-md"
          >
            Back
          </AButton>

          <AButton
            type="button"
            variant="primary"
            size="sm"
            loading={isSaving}
            onClick={formData.Tran_Id ? handleUpdate : handleSave}
            className="!h-9 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-md"
          >
            {formData.Tran_Id ? "Update declaration" : "Save declaration"}
          </AButton>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* TOP EMPLOYEE DETAILS CARD */}
      {/* ---------------------------------------------------------------- */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          <Einput
            title="Empcode"
            name="Emp_Code"
            value={formData.Emp_Code}
            disabled
            className="!h-12 rounded-lg bg-slate-50 text-md dark:bg-slate-800/60"
          />

          <Einput
            title="Name"
            name="Emp_Name"
            value={formData.Emp_Name}
            disabled
            className="!h-12 rounded-lg bg-slate-50 text-md dark:bg-slate-800/60"
          />

          <Einput
            title="Designation"
            name="Designation"
            value={formData.Designation || "—"}
            disabled
            className="!h-12 rounded-lg bg-slate-50 text-md dark:bg-slate-800/60"
          />

          <Einput
            title="PF applicable"
            name="PF"
            value={
              formData.PF === 1 ||
              formData.PF === "1" ||
              formData.PF === "Y" ||
              formData.PF === "Yes"
                ? "Yes"
                : "No"
            }
            disabled
            className="!h-12 rounded-lg bg-slate-50 text-md dark:bg-slate-800/60"
          />

          <Einput
            title="Age"
            name="Age"
            value={formData.Age ? `${formData.Age} years` : "—"}
            disabled
            className="!h-12 rounded-lg bg-slate-50 text-md dark:bg-slate-800/60"
          />

          <Eselect
            title="Location (in Co.)"
            name="BrLocation"
            option={locationOptions}
            initialValue={formData.BrLocation ? String(formData.BrLocation) : ""}
            handleInputChange={handleInputChange}
            className="!h-12 rounded-lg w-full text-md"
          />

          <Einput
            title="PAN"
            name="PAN_No"
            value={formData.PAN_No || ""}
            handleInputChange={handleInputChange}
            className="!h-12 rounded-lg text-md"
          />

          <Eselect
            title="Salaried / other"
            name="Salaried"
            option={SALARIED_OPTIONS}
            initialValue={formData.Salaried || "Salaried"}
            handleInputChange={handleInputChange}
            className="!h-12 rounded-lg w-full text-md"
          />

          <Eselect
            title="Residence"
            name="Residence"
            option={RESIDENCE_OPTIONS}
            initialValue={formData.Residence || "OTHER"}
            handleInputChange={handleInputChange}
            className="!h-12 rounded-lg w-full text-md"
          />

          <div className="sm:col-span-2 lg:col-span-3">
            <Einput
              title="Landlord's PAN"
              name="Landlord_PAN"
              placeholder="IF RENT > ₹1 LAKH / YR"
              value={formData.Landlord_PAN || ""}
              handleInputChange={handleInputChange}
              className="!h-12 rounded-lg text-md"
            />
          </div>

          <div className="sm:col-span-2 md:col-span-3 lg:col-span-6">
            <Einput
              title="Address"
              name="Emp_Add"
              value={formData.Emp_Add || ""}
              handleInputChange={handleInputChange}
              className="!h-12 rounded-lg text-md"
            />
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* MAIN TWO-COLUMN BODY */}
      {/* ---------------------------------------------------------------- */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* -------------------------------------------------------------- */}
        {/* LEFT COLUMN: DEDUCTION U/S 80C */}
        {/* -------------------------------------------------------------- */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {/* 80C Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="relative">
                <span className="text-md font-bold text-slate-800 dark:text-slate-100">
                  Deduction u/s 80C
                </span>
                <span className="absolute -bottom-3 left-0 h-0.5 w-full bg-indigo-600 rounded-full" />
              </div>

              <span className="text-md font-semibold text-slate-700 dark:text-slate-200">
                ₹{claimed80C.toLocaleString("en-IN")} of ₹1,50,000
              </span>
            </div>

            {/* Helper Alert Text */}
            <p className="mt-3 text-md text-slate-500 dark:text-slate-400">
              {remaining80C > 0
                ? `₹${remaining80C.toLocaleString("en-IN")} more can be claimed under 80C.`
                : "Maximum limit of ₹1,50,000 claimed under 80C."}
            </p>

            {/* 80C Items List */}
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {SECTION_80C_ITEMS.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between py-2.5 gap-2"
                >
                  <span className="text-md font-medium text-slate-700 dark:text-slate-200">
                    {item.title}
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="relative w-32 sm:w-36">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-md text-slate-400">
                        ₹
                      </span>
                      <Einput
                        type="number"
                        name={item.key}
                        value={formData[item.key] ?? 0}
                        handleInputChange={handleInputChange}
                        hideLabel
                        className="!h-8 !pl-7 !pr-2 text-right text-md rounded-lg"
                      />
                    </div>

                    <AButton
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => showDialog(item.title, item.key)}
                      className="!h-8 !w-8 !p-0 rounded-lg text-indigo-600 border-indigo-200 hover:bg-indigo-50 dark:border-indigo-800 dark:hover:bg-indigo-950/50"
                    >
                      <Plus size={14} />
                    </AButton>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------- */}
        {/* RIGHT COLUMN: 80D, OTHER, HOUSE PROPERTY & COMPUTATION */}
        {/* -------------------------------------------------------------- */}
        <div className="space-y-4 lg:col-span-5">
          {/* CARD 1: 80D MEDICLAIM */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-md font-bold text-slate-800 dark:text-slate-100">
                80D · Mediclaim
              </h3>
              <span className="text-md font-semibold text-slate-500 dark:text-slate-400">
                Allowed ₹{Number(formData.Ded_80D_1 || 0).toLocaleString("en-IN")}
              </span>
            </div>

            <div className="mt-3">
              <div className="grid grid-cols-12 text-md font-semibold text-slate-400 pb-2">
                <div className="col-span-6">Premium for</div>
                <div className="col-span-2 text-center">Age</div>
                <div className="col-span-4 text-right">Premium paid</div>
              </div>

              {/* Self, spouse & children */}
              <div className="grid grid-cols-12 items-center py-2 border-t border-slate-100 dark:border-slate-800">
                <div className="col-span-6">
                  <p className="text-md font-medium text-slate-700 dark:text-slate-200">
                    Self, spouse & children
                  </p>
                  <p className="text-md text-slate-400">Up to ₹25,000</p>
                </div>

                <div className="col-span-2 px-1">
                  <Einput
                    type="number"
                    name="Inv_12_1"
                    value={formData.Inv_12_1 ?? 0}
                    handleInputChange={handleInputChange}
                    hideLabel
                    className="!h-8 text-center text-md rounded-lg"
                  />
                </div>

                <div className="col-span-4 pl-1">
                  <Einput
                    type="number"
                    name="Inv_12_2"
                    value={formData.Inv_12_2 ?? 0}
                    handleInputChange={handleInputChange}
                    hideLabel
                    className="!h-8 text-right text-md rounded-lg"
                  />
                </div>
              </div>

              {/* Parents */}
              <div className="grid grid-cols-12 items-center py-2 border-t border-slate-100 dark:border-slate-800">
                <div className="col-span-6">
                  <p className="text-md font-medium text-slate-700 dark:text-slate-200">
                    Parents
                  </p>
                  <p className="text-md text-slate-400">Up to ₹25,000</p>
                </div>

                <div className="col-span-2 px-1">
                  <Einput
                    type="number"
                    name="Inv_13_1"
                    value={formData.Inv_13_1 ?? 0}
                    handleInputChange={handleInputChange}
                    hideLabel
                    className="!h-8 text-center text-md rounded-lg"
                  />
                </div>

                <div className="col-span-4 pl-1">
                  <Einput
                    type="number"
                    name="Inv_13_2"
                    value={formData.Inv_13_2 ?? 0}
                    handleInputChange={handleInputChange}
                    hideLabel
                    className="!h-8 text-right text-md rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* CARD 2: OTHER DEDUCTIONS */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-md font-bold text-slate-800 dark:text-slate-100">
                  Other deductions
                </h3>
                <p className="text-md text-slate-400 mt-0.5">
                  80E, 80G, 80CCD(1B), 80TTA and others. Add one if it applies.
                </p>
              </div>

              <AButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => showDialog("Other Deductions (80G)", "Ded_80G_1")}
                className="text-md !h-8 rounded-lg text-indigo-600 border-indigo-200 hover:bg-indigo-50 dark:border-indigo-800 dark:hover:bg-indigo-950/50"
              >
                + Add section
              </AButton>
            </div>

            {Number(formData.Ded_80G_1) > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between dark:border-slate-800">
                <span className="text-md font-medium text-slate-700 dark:text-slate-200">
                  Deduction U/S 80G
                </span>
                <div className="w-32 sm:w-36">
                  <Einput
                    type="number"
                    name="Ded_80G_1"
                    value={formData.Ded_80G_1}
                    handleInputChange={handleInputChange}
                    hideLabel
                    className="!h-8 text-right text-md rounded-lg"
                  />
                </div>
              </div>
            )}
          </div>

          {/* CARD 3: HOUSE PROPERTY & OTHER INCOME */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <h3 className="text-md font-bold text-slate-800 dark:text-slate-100">
              House property & other income
            </h3>

            {/* Income from house property */}
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-md font-medium text-slate-700 dark:text-slate-200">
                  Income from house property
                </p>
                <p className="text-md text-slate-400">
                  Rent received from a let-out property
                </p>
              </div>

              <div className="w-32 sm:w-36">
                <Einput
                  type="number"
                  name="Inc_22"
                  value={formData.Inc_22 ?? 0}
                  handleInputChange={handleInputChange}
                  hideLabel
                  className="!h-8 text-right text-md rounded-lg"
                />
              </div>
            </div>

            {/* Interest paid on home loan */}
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-md font-medium text-slate-700 dark:text-slate-200">
                  Interest paid on home loan
                </p>
                <p className="text-md text-slate-400">
                  Sec 24(b) · self-occupied cap ₹2,00,000
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-32 sm:w-36">
                  <Einput
                    type="number"
                    name="Inc_24"
                    value={formData.Inc_24 ?? 0}
                    handleInputChange={handleInputChange}
                    hideLabel
                    className="!h-8 text-right text-md rounded-lg"
                  />
                </div>

                <AButton
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    showDialog("Interest Paid on Home Loan", "Inc_24")
                  }
                  className="text-md !h-8 rounded-lg text-indigo-600 border-indigo-200 hover:bg-indigo-50 dark:border-indigo-800 dark:hover:bg-indigo-950/50"
                >
                  + Add loan
                </AButton>
              </div>
            </div>

            {/* Other income received */}
            <div className="flex items-center justify-between py-1.5">
              <div>
                <p className="text-md font-medium text-slate-700 dark:text-slate-200">
                  Other income received
                </p>
                <p className="text-md text-slate-400">
                  Interest, commission, freelance
                </p>
              </div>

              <div className="w-32 sm:w-36">
                <Einput
                  type="number"
                  name="Inc_27"
                  value={formData.Inc_27 ?? 0}
                  handleInputChange={handleInputChange}
                  hideLabel
                  className="!h-8 text-right text-md rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* CARD 4: COMPUTATION SUMMARY */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-3">
              Computation · {fyLabel}
            </h3>

            <div className="space-y-2 text-md">
              <div className="flex items-center justify-between py-1 text-slate-600 dark:text-slate-300">
                <span>Deduction u/s 80C</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  ₹{claimed80C.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 text-slate-600 dark:text-slate-300">
                <span>Deduction u/s 80D</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  ₹{Number(formData.Ded_80D_1 || 0).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 text-slate-600 dark:text-slate-300">
                <span>Other deductions</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  ₹{Number(formData.Ded_80G_1 || 0).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 text-slate-600 dark:text-slate-300">
                <span>
                  Home loan interest{" "}
                  <span className="text-md text-slate-400">(sec 24b)</span>
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  ₹{Math.abs(Number(formData.Inc_25 || 0)).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 text-slate-600 dark:text-slate-300">
                <span>Income from house property</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  ₹{Number(formData.Inc_22 || 0).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 text-slate-600 dark:text-slate-300">
                <span>Other income received</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  ₹{Number(formData.Inc_27 || 0).toLocaleString("en-IN")}
                </span>
              </div>

              {/* Total Deduction Box */}
              <div className="mt-3 pt-3">
                <div className="rounded-xl bg-indigo-50/80 p-3.5 flex items-center justify-between dark:bg-indigo-950/40">
                  <div>
                    <p className="font-bold text-md text-indigo-950 dark:text-indigo-200">
                      Total deduction
                    </p>
                    <p className="text-md text-slate-500 dark:text-slate-400">
                      Interest, commission, freelance
                    </p>
                  </div>

                  <span className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                    ₹{Number(formData.Totl_Ded || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* CERTIFICATES UPLOAD DIALOG */}
      {/* ---------------------------------------------------------------- */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold uppercase text-slate-800 dark:text-slate-100">
              Upload Proof · {attachmentTitle}
            </DialogTitle>
            <DialogDescription className="text-md text-slate-500">
              Attach supporting investment receipts, bills or bank certificates.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2">
            <CertificatesUpload
              items={uploadItems}
              value={uploadFiles}
              onChange={handleUploadFilesChange}
              compact
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <AButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDialogOpen(false)}
            >
              Cancel
            </AButton>

            <AButton
              type="button"
              variant="primary"
              size="sm"
              onClick={handleSaveAttachments}
            >
              Save Attachments
            </AButton>
          </div>
        </DialogContent>
      </Dialog>

      <HashloaderComponent isLoading={isLoading} />
    </div>
  );
}
