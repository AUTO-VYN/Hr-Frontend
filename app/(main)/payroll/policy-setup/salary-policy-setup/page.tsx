"use client";
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import {
  Settings,
  Clock,
  Eye,
  Edit,
  Trash2,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  X,
  AlertCircle,
  CheckCircle,
  XCircle,
  IndianRupee,
  ShieldCheck,
  Receipt,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import Switch from "@/components/atoms/Switch";
import { StatCard } from "@/components/Templates/card";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";
import CustomSelectSearch from "@/components/atoms/Select";
import { useCurrentUser } from "@/app/hooks/use-current-user";

type WageBaseItem = { component: string; operator: string };
type PTSlab = { fromAmt: number | null; toAmt: number | null; taxAmt: number | null };
type Option = { value: string; label: string };

type SalaryPolicyData = {
  policyName: string;
  effectiveFrom: string;
  effectiveTo: string;
  description: string;
  isActive: boolean;
  salaryStructure: string;
  payFrequency: string;
  payrollCalendar: string;
  location: string[];
  employeeType: string;
  salaryConfigMode: string;
  earningComponents: {
    code: string;
    name: string;
    calcType: "flat" | "percentage";
    value: string;
    percentageOf: string;
    taxable: boolean;
    enabled: boolean;
  }[];
  specialAllowances: {
    allowanceName: string;
    calcType: string;
    value: string;
    percentageOf: string;
    taxable: boolean;
  }[];
  pfApplicable: boolean;
  pfPremBase: WageBaseItem[];
  pfEmpRate: string;
  pfEmpCap: string;
  pfEpsRate: string;
  pfEpsCap: string;
  pfEpfRate: string;
  pfEpfCap: string;
  pfAdminRate: string;
  pfAdminCap: string;
  pfEdliRate: string;
  pfEdliCap: string;
  esiApplicable: boolean;
  esiWageBase: WageBaseItem[];
  esiEmployeeRate: string;
  esiEmployerRate: string;
  esiCeiling: string;
  ptApplicable: boolean;
  ptState: string;
  ptWageBase: WageBaseItem[];
  ptSlabsMale: PTSlab[];
  ptSlabsFemale: PTSlab[];
  lwfContributionType: string;
  lwfApplicable: boolean;
  lwfRegion: string;
  lwfFrequency: string;
  lwfMonth: string[];
  lwfEmployeeAmount: string;
  lwfEmployerAmount: string;
  lwfCeiling: string;
  overtimeApplicable: boolean;
  OTWageBase: WageBaseItem[];
  overtimeRate: string;
  overtimeCalcType: string;
  overtimeMinHoursPerDay: string;
  overtimeMaxHoursPerDay: string;
  overtimeMinDaysPerMonth: string;
  overtimeMaxDaysPerMonth: string;
  TDSWageBase: WageBaseItem[];
  taxCalcFrequency: string;
  educationCessRate: string;
  bonusApplicable: boolean;
  BonusWageBase: WageBaseItem[];
  bonusType: string;
  bonusPercentage: string;
  ewfApplicable: boolean;
  ewfWageBase: WageBaseItem[];
  ewfEmployeeRate: string;
  ewfEmployerRate: string;
  ewfCeiling: string;
  gratuityApplicable: boolean;
  GratuityWageBase: WageBaseItem[];
  gratuityPercentage: string;
  gratuityMinYears: string;
  leaveEncashmentApplicable: boolean;
  LeaveEncashWageBase: WageBaseItem[];
  leaveEncashMaxDaysPerYear: string;
  leaveEncashPayoutFrequency: string;
};

type PolicyTableData = {
  UTD: string;
  policyName: string;
  salaryStructure: string;
  payFrequency: string;
  startDate: string;
  endDate: string;
  status: "active" | "inactive" | "draft";
};

const defaultForm: SalaryPolicyData = {
  policyName: "",
  effectiveFrom: "",
  effectiveTo: "",
  description: "",
  isActive: true,
  salaryStructure: "monthly_fixed",
  payFrequency: "monthly",
  payrollCalendar: "calendar",
  location: [],
  employeeType: "all",
  salaryConfigMode: "",
  earningComponents: [
    { code: "BASIC", name: "Basic", calcType: "percentage", value: "", percentageOf: "gross", taxable: false, enabled: false },
    { code: "HRA", name: "House Rent Allowance", calcType: "percentage", value: "", percentageOf: "gross", taxable: false, enabled: false },
    { code: "DA", name: "DA", calcType: "percentage", value: "", percentageOf: "gross", taxable: false, enabled: false },
    { code: "CONV", name: "Conveyance Allowance", calcType: "flat", value: "", percentageOf: "", taxable: false, enabled: false },
    { code: "MEDICAL", name: "Medical Allowance", calcType: "flat", value: "", percentageOf: "", taxable: false, enabled: false },
    { code: "SPECIAL", name: "Special Allowance", calcType: "percentage", value: "0", percentageOf: "ctc", taxable: false, enabled: false },
  ],
  specialAllowances: [],
  pfApplicable: true,
  pfPremBase: [{ component: "EarnBasic", operator: "+" }],
  pfEmpRate: "",
  pfEmpCap: "",
  pfEpsRate: "",
  pfEpsCap: "",
  pfEpfRate: "",
  pfEpfCap: "",
  pfAdminRate: "",
  pfAdminCap: "",
  pfEdliRate: "",
  pfEdliCap: "",
  esiApplicable: true,
  esiWageBase: [{ component: "EarnGross", operator: "+" }],
  esiEmployeeRate: "",
  esiEmployerRate: "",
  esiCeiling: "",
  ptApplicable: false,
  ptState: "",
  ptWageBase: [{ component: "EarnGross", operator: "+" }],
  ptSlabsMale: [{ fromAmt: 0, toAmt: 0, taxAmt: 0 }],
  ptSlabsFemale: [{ fromAmt: 0, toAmt: 0, taxAmt: 0 }],
  lwfApplicable: false,
  lwfRegion: "",
  lwfFrequency: "yearly",
  lwfMonth: [],
  lwfEmployeeAmount: "",
  lwfEmployerAmount: "",
  lwfCeiling: "",
  lwfContributionType: "fixed",
  overtimeApplicable: false,
  OTWageBase: [{ component: "EarnGross", operator: "+" }],
  overtimeRate: "",
  overtimeCalcType: "hours",
  overtimeMinHoursPerDay: "",
  overtimeMaxHoursPerDay: "",
  overtimeMinDaysPerMonth: "",
  overtimeMaxDaysPerMonth: "",
  TDSWageBase: [{ component: "EarnGross", operator: "+" }],
  taxCalcFrequency: "monthly",
  educationCessRate: "4",
  bonusApplicable: false,
  BonusWageBase: [{ component: "EarnBasic", operator: "+" }],
  bonusType: "",
  bonusPercentage: "",
  ewfApplicable: false,
  ewfWageBase: [{ component: "EarnGross", operator: "+" }],
  ewfEmployeeRate: "",
  ewfEmployerRate: "",
  ewfCeiling: "",
  gratuityApplicable: false,
  GratuityWageBase: [{ component: "EarnBasic", operator: "+" }],
  gratuityPercentage: "",
  gratuityMinYears: "",
  leaveEncashmentApplicable: false,
  LeaveEncashWageBase: [{ component: "EarnBasic", operator: "+" }],
  leaveEncashMaxDaysPerYear: "30",
  leaveEncashPayoutFrequency: "annual",
};

export default function SalaryPolicySetup() {
  const user = useCurrentUser();
  const [sameAsMale, setSameAsMale] = useState(false);
  const [view, setView] = useState<"list" | "form">("list");
  const [expandedTab, setExpandedTab] = useState<string | null>("basic");
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [policyLogs, setPolicyLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<string | null>(null);
  const [policyTableData, setPolicyTableData] = useState<PolicyTableData[]>([]);
  const [formData, setFormData] = useState<SalaryPolicyData>(defaultForm);

  const [locations, setLocations] = useState<Option[]>([]);
  const [locationSearch, setLocationSearch] = useState("");
  const [pfPercOption, setPfPercOption] = useState<Option[]>([]);
  const [stateOption, setStateOption] = useState<Option[]>([]);
  const [salRegionOption, setSalRegionOption] = useState<Option[]>([]);
  const [WAGE_COMPONENTS, setWageComponents] = useState<Option[]>([]);
  const tabRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (sameAsMale) {
      setFormData((prev) => ({
        ...prev,
        ptSlabsFemale: prev.ptSlabsMale.map((slab) => ({
          fromAmt: slab.fromAmt,
          toAmt: slab.toAmt,
          taxAmt: slab.taxAmt,
        })),
      }));
    }
  }, [formData.ptSlabsMale, sameAsMale]);

  useEffect(() => {
    if (!user?.Comp_Code) return;
    const fetchWagesComponents = async () => {
      try {
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/admin/getWagesComponents`,
          {},
          { headers: { compcode: user.Comp_Code, name: user.name } }
        );
        const wageList = (data.data || []).map((item: any) => ({
          value: item.column_name,
          label: item.display_name,
        }));
        setWageComponents(wageList);
      } catch (err) {
        console.error(err);
      }
    };
    fetchWagesComponents();
  }, [user?.Comp_Code]);

  useEffect(() => {
    if (!user?.Comp_Code) return;
    const fetchMasters = async () => {
      try {
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/employee/masters`,
          {},
          { headers: { compcode: user.Comp_Code, name: user.name } }
        );
        const m = data.data || {};
        const toStr = (arr: Option[]) =>
          (arr || []).map((o) => ({ label: o.label, value: String(o.value) }));
        setLocations(toStr(m.LOCATION));
        setPfPercOption(toStr(m.PFPERC));
        setStateOption(toStr(m.STATE));
        setSalRegionOption(toStr(m.Sal_Region));
      } catch (err) {
        console.error(err);
      }
    };
    fetchMasters();
  }, [user?.Comp_Code]);

  const fetchPolicies = useCallback(async () => {
    if (!user?.Comp_Code) return;
    setLoading(true);
    try {
      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/salaryPolicylist`,
        { branch: user.branch },
        { headers: { compcode: user.Comp_Code, name: user.name } }
      );
      if (data.success) setPolicyTableData(data.data ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user?.Comp_Code, user?.branch, user?.name]);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const set = (key: string, val: unknown) =>
    setFormData((prev) => ({ ...prev, [key]: val }));

  const inputClass =
    "w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all";

  const formatDate = (date: string) => {
    if (!date) return "Not set";
    const d = new Date(date);
    if (isNaN(d.getTime())) return date;
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const parseFormula = (val: unknown, fallback: WageBaseItem[]): WageBaseItem[] => {
    if (!val) return fallback;
    if (Array.isArray(val)) return val;
    if (typeof val === "string") {
      const tokens = val.trim().split(/\s+/);
      const items: WageBaseItem[] = [];
      let i = 0;
      while (i < tokens.length) {
        if (i === 0) {
          items.push({ component: tokens[i], operator: "+" });
          i++;
        } else {
          const op = tokens[i];
          const comp = tokens[i + 1];
          if (comp) items.push({ component: comp, operator: op });
          i += 2;
        }
      }
      return items.length > 0 ? items : fallback;
    }
    return fallback;
  };

  const parseSlabs = (value: any): PTSlab[] => {
    if (!value) return [{ fromAmt: 0, toAmt: 0, taxAmt: 0 }];
    if (Array.isArray(value)) return value;
    try {
      return JSON.parse(value);
    } catch {
      return [{ fromAmt: 0, toAmt: 0, taxAmt: 0 }];
    }
  };

  const parseMonths = (val: unknown): string[] => {
    if (!val) return [];
    if (Array.isArray(val)) return val.map((v) => String(v).trim());
    if (typeof val === "string") {
      const trimmed = val.trim();
      if (trimmed.startsWith("[")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) return parsed.map((v) => String(v).trim());
        } catch {}
      }
      return trimmed.split(",").map((v) => v.trim()).filter(Boolean);
    }
    return [];
  };

  const buildFormula = (items: any) => {
    if (!items) return "";
    if (typeof items === "string") return items;
    if (!Array.isArray(items)) return "";
    return items
      .map((item, index) =>
        index === 0 ? item.component : `${item.operator} ${item.component}`
      )
      .join(" ");
  };

  const handleEditClick = async (UTD: string) => {
    try {
      const result = await Swal.fire({
        title: "Edit Policy?",
        text: "Do you want to edit this salary policy?",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Yes, Edit",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#4338CA",
      });
      if (!result.isConfirmed) return;

      setLoading(true);
      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/salaryPolicygetById`,
        { UTD },
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );
      if (data.success && data.data) {
        const p = data.data;
        setFormData({
          ...defaultForm,
          policyName: p.policy_name ?? "",
          effectiveFrom: p.effective_from?.split("T")[0] ?? "",
          effectiveTo: p.effective_to?.split("T")[0] ?? "",
          description: p.description ?? "",
          isActive: p.is_active === 1,
          salaryStructure: p.salary_structure ?? "monthly_fixed",
          lwfContributionType: p.lwf_contribution_type ?? "fixed",
          payFrequency: p.pay_frequency ?? "monthly",
          payrollCalendar: p.payroll_calendar ?? "calendar",
          employeeType: p.employee_type ?? "all",
          location: p.locations
            ? p.locations.split(",").map((x: string) => x.trim()).filter(Boolean)
            : [],
          salaryConfigMode: p.salary_config_mode ?? "",
          earningComponents: p.earning_components
            ? typeof p.earning_components === "string"
              ? JSON.parse(p.earning_components)
              : p.earning_components
            : defaultForm.earningComponents,
          specialAllowances: p.special_allowances
            ? typeof p.special_allowances === "string"
              ? JSON.parse(p.special_allowances)
              : p.special_allowances
            : [],
          pfApplicable: Boolean(p.pf_applicable),
          esiApplicable: Boolean(p.esi_applicable),
          ptApplicable: Boolean(p.pt_applicable),
          lwfApplicable: Boolean(p.lwf_applicable),
          bonusApplicable: Boolean(p.bonus_applicable),
          overtimeApplicable: Boolean(p.ot_applicable),
          pfEmpRate: String(p.pf_emp_rate ?? ""),
          pfEmpCap: String(p.pf_emp_cap ?? ""),
          pfEpsRate: String(p.pf_eps_rate ?? ""),
          pfEpsCap: String(p.pf_eps_cap ?? ""),
          pfEpfRate: String(p.pf_epf_rate ?? ""),
          pfEpfCap: String(p.pf_epf_cap ?? ""),
          pfAdminRate: String(p.pf_admin_rate ?? ""),
          pfAdminCap: String(p.pf_admin_cap ?? ""),
          pfEdliRate: String(p.pf_edli_rate ?? ""),
          pfEdliCap: String(p.pf_edli_cap ?? ""),
          esiEmployeeRate: String(p.esi_employee_rate ?? ""),
          esiEmployerRate: String(p.esi_employer_rate ?? ""),
          esiCeiling: String(p.esi_ceiling ?? ""),
          ptState: p.pt_state ?? "",
          ptSlabsMale: parseSlabs(p.pt_slabs_male),
          ptSlabsFemale: parseSlabs(p.pt_slabs_female),
          lwfRegion: p.lwf_region ?? "",
          lwfFrequency: p.lwf_frequency ?? "yearly",
          lwfMonth: parseMonths(p.lwf_month),
          lwfEmployeeAmount: String(p.lwf_employee_amount ?? ""),
          lwfEmployerAmount: String(p.lwf_employer_amount ?? ""),
          lwfCeiling: String(p.lwf_ceiling ?? ""),
          overtimeRate: String(p.ot_rate ?? "2"),
          overtimeCalcType: p.ot_calc_type ?? "hours",
          overtimeMinHoursPerDay: String(p.ot_min_hours_day ?? ""),
          overtimeMaxHoursPerDay: String(p.ot_max_hours_day ?? ""),
          overtimeMinDaysPerMonth: String(p.ot_min_days_month ?? ""),
          overtimeMaxDaysPerMonth: String(p.ot_max_days_month ?? ""),
          taxCalcFrequency: p.tax_calc_frequency ?? "monthly",
          educationCessRate: String(p.education_cess_rate ?? "4"),
          bonusType: p.bonus_type ?? "statutory",
          bonusPercentage: String(p.bonus_percentage ?? "8.33"),
          ewfApplicable: Boolean(p.ewf_applicable),
          ewfEmployeeRate: String(p.ewf_employee_rate ?? ""),
          ewfEmployerRate: String(p.ewf_employer_rate ?? ""),
          ewfCeiling: String(p.ewf_ceiling ?? ""),
          ewfWageBase: parseFormula(p.ewf_wage_base, defaultForm.ewfWageBase),
          pfPremBase: parseFormula(p.pf_prem_base, defaultForm.pfPremBase),
          esiWageBase: parseFormula(p.esi_wage_base, defaultForm.esiWageBase),
          ptWageBase: parseFormula(p.pt_wage_base, defaultForm.ptWageBase),
          OTWageBase: parseFormula(p.ot_wage_base, defaultForm.OTWageBase),
          TDSWageBase: parseFormula(p.tds_wage_base, defaultForm.TDSWageBase),
          BonusWageBase: parseFormula(p.bonus_wage_base, defaultForm.BonusWageBase),
          gratuityApplicable: Boolean(p.gratuity_applicable),
          gratuityPercentage: String(p.gratuity_percentage ?? ""),
          gratuityMinYears: String(p.gratuity_min_years ?? ""),
          GratuityWageBase: parseFormula(p.gratuity_wage_base, defaultForm.GratuityWageBase),
          leaveEncashmentApplicable: Boolean(p.leave_encashment_applicable),
          LeaveEncashWageBase: parseFormula(p.leave_encash_wage_base, defaultForm.LeaveEncashWageBase),
          leaveEncashMaxDaysPerYear: String(p.leave_encash_max_days_year ?? "30"),
          leaveEncashPayoutFrequency: p.leave_encash_payout_frequency ?? "annual",
        });
        setEditingPolicy(UTD);
        setView("form");
        setExpandedTab("basic");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const buildPayload = () => ({
    policy_name: formData.policyName,
    effective_from: formData.effectiveFrom,
    effective_to: formData.effectiveTo,
    description: formData.description,
    is_active: formData.isActive ? 1 : 0,
    salary_structure: formData.salaryStructure,
    lwf_contribution_type: formData.lwfContributionType,
    pay_frequency: formData.payFrequency,
    payroll_calendar: formData.payrollCalendar,
    employee_type: formData.employeeType,
    locations: formData.location.join(","),
    salary_config_mode: formData.salaryConfigMode,
    earning_components:
      formData.salaryConfigMode == "employee_master"
        ? null
        : JSON.stringify(formData.earningComponents),
    special_allowances:
      formData.salaryConfigMode == "employee_master"
        ? null
        : JSON.stringify(formData.specialAllowances),
    pf_applicable: formData.pfApplicable ? 1 : 0,
    pf_prem_base: buildFormula(formData.pfPremBase),
    pf_emp_rate: formData.pfEmpRate,
    pf_emp_cap: formData.pfEmpCap,
    pf_eps_rate: formData.pfEpsRate,
    pf_eps_cap: formData.pfEpsCap,
    pf_epf_rate: formData.pfEpfRate,
    pf_epf_cap: formData.pfEpfCap,
    pf_admin_rate: formData.pfAdminRate,
    pf_admin_cap: formData.pfAdminCap,
    pf_edli_rate: formData.pfEdliRate,
    pf_edli_cap: formData.pfEdliCap,
    esi_applicable: formData.esiApplicable ? 1 : 0,
    esi_wage_base: buildFormula(formData.esiWageBase),
    esi_employee_rate: formData.esiEmployeeRate,
    esi_employer_rate: formData.esiEmployerRate,
    esi_ceiling: formData.esiCeiling,
    pt_applicable: formData.ptApplicable ? 1 : 0,
    pt_state: formData.ptState,
    pt_wage_base: buildFormula(formData.ptWageBase),
    pt_slabs_male: JSON.stringify(formData.ptSlabsMale),
    pt_slabs_female: JSON.stringify(formData.ptSlabsFemale),
    lwf_applicable: formData.lwfApplicable ? 1 : 0,
    lwf_region: formData.lwfRegion,
    lwf_frequency: formData.lwfFrequency,
    lwf_month: formData.lwfMonth.join(","),
    lwf_employee_amount: formData.lwfEmployeeAmount,
    lwf_employer_amount: formData.lwfEmployerAmount,
    lwf_ceiling: formData.lwfCeiling,
    ot_applicable: formData.overtimeApplicable ? 1 : 0,
    ot_wage_base: buildFormula(formData.OTWageBase),
    ot_rate: formData.overtimeRate,
    ot_calc_type: formData.overtimeCalcType,
    ot_min_hours_day:
      formData.overtimeCalcType === "hours" ? formData.overtimeMinHoursPerDay : null,
    ot_max_hours_day:
      formData.overtimeCalcType === "hours" ? formData.overtimeMaxHoursPerDay : null,
    ot_min_days_month:
      formData.overtimeCalcType === "days" ? formData.overtimeMinDaysPerMonth : null,
    ot_max_days_month:
      formData.overtimeCalcType === "days" ? formData.overtimeMaxDaysPerMonth : null,
    tds_wage_base: buildFormula(formData.TDSWageBase),
    tax_calc_frequency: formData.taxCalcFrequency,
    education_cess_rate: formData.educationCessRate,
    bonus_applicable: formData.bonusApplicable ? 1 : 0,
    bonus_wage_base: buildFormula(formData.BonusWageBase),
    bonus_type: formData.bonusType,
    bonus_percentage: formData.bonusPercentage,
    company_code: user?.Comp_Code,
    created_by: user?.name,
    updated_by: user?.name,
    ewf_applicable: formData.ewfApplicable ? 1 : 0,
    ewf_wage_base: buildFormula(formData.ewfWageBase),
    ewf_employee_rate: formData.ewfEmployeeRate,
    ewf_employer_rate: formData.ewfEmployerRate,
    ewf_ceiling: formData.ewfCeiling,
    gratuity_applicable: formData.gratuityApplicable ? 1 : 0,
    gratuity_wage_base: buildFormula(formData.GratuityWageBase),
    gratuity_percentage: formData.gratuityPercentage,
    gratuity_min_years: formData.gratuityMinYears,
    leave_encashment_applicable: formData.leaveEncashmentApplicable ? 1 : 0,
    leave_encash_wage_base: buildFormula(formData.LeaveEncashWageBase),
    leave_encash_max_days_year: formData.leaveEncashMaxDaysPerYear,
    leave_encash_payout_frequency: formData.leaveEncashPayoutFrequency,
  });

  const handleSave = async () => {
    if (!formData.policyName?.trim()) {
      return Swal.fire({
        icon: "warning",
        title: "Validation",
        text: "Policy Name is required",
      });
    }
    if (!formData.effectiveFrom) {
      return Swal.fire({
        icon: "warning",
        title: "Validation",
        text: "Effective From Date is required",
      });
    }
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/salaryPolicySave`,
        buildPayload(),
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );
      const result = response.data;
      if (!result.success) {
        return Swal.fire({
          icon: "error",
          title: "Save Failed",
          text: result.message || "Unable to save policy",
        });
      }
      await Swal.fire({
        icon: "success",
        title: "Success",
        text: result.message,
        timer: 1500,
        showConfirmButton: false,
      });
      setFormData(defaultForm);
      setEditingPolicy(null);
      setView("list");
      fetchPolicies();
    } catch (err: any) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: err?.response?.data?.message || err?.message || "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      const result = await Swal.fire({
        icon: "question",
        title: "Update Policy?",
        text: "Are you sure you want to save the changes to this salary policy?",
        showCancelButton: true,
        confirmButtonText: "Yes, Update",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#22c55e",
      });
      if (!result.isConfirmed) return;

      setLoading(true);
      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/salaryPolicyupdate`,
        { ...buildPayload(), UTD: editingPolicy },
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );
      if (data.success) {
        Swal.fire({
          icon: "success",
          title: "Policy Updated!",
          timer: 2000,
          showConfirmButton: false,
        });
        setView("list");
        setEditingPolicy(null);
        setFormData(defaultForm);
        fetchPolicies();
      } else {
        Swal.fire({ icon: "error", title: "Update Failed", text: data.message });
      }
    } catch (err: any) {
      Swal.fire({ icon: "error", title: "Error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (UTD: string) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Deactivate Policy?",
      text: "This will mark the policy as inactive.",
      showCancelButton: true,
      confirmButtonText: "Yes, Deactivate",
      confirmButtonColor: "#ef4444",
    });
    if (!result.isConfirmed) return;
    try {
      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/salaryPolicydelete`,
        { UTD, export_type: 33 },
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );
      if (data.success) {
        Swal.fire({
          icon: "success",
          title: "Deactivated!",
          timer: 1500,
          showConfirmButton: false,
        });
        fetchPolicies();
      }
    } catch (err: any) {
      Swal.fire({ icon: "error", title: "Error", text: err.message });
    }
  };

  const fetchPolicyLogs = async () => {
    if (!editingPolicy) {
      Swal.fire({
        icon: "warning",
        title: "No Policy Selected",
        text: "Please select a policy to view logs",
      });
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/getSalaryPolicyHistory`,
        { policyId: editingPolicy },
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );
      if (response.data.success) {
        setPolicyLogs(response.data.data || []);
        setShowLogModal(true);
      } else {
        throw new Error(response.data.message || "Failed to load history");
      }
    } catch (error: any) {
      console.error("Error fetching policy logs:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error?.response?.data?.message || "Unable to load history",
      });
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: "basic", label: "Basic Info", icon: Settings, proTip: "Define policy name, structure, pay frequency and applicability", color: "text-indigo-600" },
    { id: "earnings", label: "Earnings", icon: IndianRupee, proTip: "Configure Basic, HRA and all earning components", color: "text-cyan-500" },
    { id: "deductions", label: "Salary Earning & Deductions Component", icon: ShieldCheck, proTip: "Configure PF, ESI, PT, LWF and other deductions", color: "text-emerald-600" },
    { id: "overtime", label: "Overtime", icon: Clock, proTip: "Configure overtime rates and maximum hour limits", color: "text-violet-500" },
    { id: "tax", label: "Tax (TDS)", icon: Receipt, proTip: "Select tax regime and TDS computation frequency", color: "text-amber-500" },
    { id: "bonus", label: "Bonus & Arrear", icon: TrendingUp, proTip: "Set up bonus eligibility and calculation methods", color: "text-purple-500" },
    { id: "gratuity", label: "Gratuity", icon: ShieldCheck, proTip: "Configure gratuity percentage and eligibility criteria", color: "text-rose-500" },
    { id: "leaveEncashment", label: "Leave Encashment", icon: Receipt, proTip: "Configure leave encashment wage base and payout rules", color: "text-teal-500" },
  ];

  const proTips: Record<string, { title: string; tips: string[] }> = {
    basic: {
      title: "Basic Configuration",
      tips: [
        "Use a clear name like 'Standard Monthly — All Locations 2026' for easy identification in the list view",
        "Effective From is mandatory — leave Effective To blank for open-ended policies that stay active indefinitely",
        "Salary Structure drives downstream logic — 'CTC Based' unlocks the Earnings tab; 'Monthly Fixed' skips it",
        "Map policies to specific Locations using the checkbox panel — 'Select All' creates a universal fallback policy",
        "Employee Type filter (Permanent / Contract / Probation / Trainee) allows differentiated policies per company",
        "Payroll Calendar: use 'Financial Year (Apr–Mar)' — standard for Indian companies",
      ],
    },
    earnings: {
      title: "Earnings Setup",
      tips: [
        "Select 'As Per Employee Master' if each employee already has their own salary breakup defined",
        "Select 'CTC Based' to enforce a uniform structure where all components are derived from the employee's CTC",
        "HRA: 40% of Basic for non-metro cities, 50% for metro (Delhi, Mumbai, Kolkata, Chennai)",
        "Special Allowance acts as the CTC balancer — it absorbs whatever is left after all other components are calculated",
      ],
    },
    deductions: {
      title: "Statutory Deductions",
      tips: [
        "PF: Employee contributes 12%; Employer 12% split as 8.33% to EPS + 3.67% to EPF",
        "ESI: Employee 0.75% + Employer 3.25% — applicable only when gross salary ≤ ₹21,000/month ceiling",
        "PT slabs are state-specific — Karnataka, Maharashtra, West Bengal, Telangana are major states",
        "LWF applies in specific states only — configure Frequency and Contribution Month accordingly",
      ],
    },
    overtime: {
      title: "Overtime Rules",
      tips: [
        "OT rate of 2x (Double) is mandatory under the Factories Act, 1948",
        "For non-factory / managerial staff, 1.5x (Time & Half) is the common contractual rate",
        "OT Wage Base: use Basic only for restricted OT cost, or Gross for comprehensive computation",
      ],
    },
    tax: {
      title: "TDS Configuration",
      tips: [
        "TDS Wage Base must include all taxable earnings — exclude PF, ESI, and PT",
        "Monthly computation is standard — distributes tax liability evenly across 12 months",
        "Education Cess is fixed at 4% on total income tax",
      ],
    },
    bonus: {
      title: "Bonus & Arrear",
      tips: [
        "Statutory Bonus applies to employees with salary ≤ ₹21,000/month",
        "Minimum Statutory Bonus is 8.33% of Basic+DA; Maximum is 20%",
        "Bonus Wage Base must be Basic + DA only",
      ],
    },
    gratuity: {
      title: "Gratuity Configuration",
      tips: [
        "Gratuity is payable under the Payment of Gratuity Act, 1972",
        "Standard formula: (Basic + DA) × 15/26 × Number of years of service (4.81% accrual)",
        "Minimum eligibility is 5 years of continuous service",
      ],
    },
    leaveEncashment: {
      title: "Leave Encashment Configuration",
      tips: [
        "Formula: (Basic + DA) ÷ 30 × Number of Encashable Days",
        "Encashment can happen annually (year-end), at exit, or both",
        "Maximum encashable days per year is typically capped at 30 days",
      ],
    },
  };

  const kpiStats = useMemo(() => {
    const total = policyTableData.length;
    const active = policyTableData.filter((p) => p.status === "active").length;
    const now = new Date();
    const in30Days = new Date();
    in30Days.setDate(now.getDate() + 30);
    const endingSoon = policyTableData.filter((p) => {
      if (!p.endDate) return false;
      const end = new Date(p.endDate);
      return !isNaN(end.getTime()) && end >= now && end <= in30Days;
    }).length;
    return { total, active, endingSoon };
  }, [policyTableData]);

  const missingRequiredFields = useMemo(() => {
    const missing: { label: string; tab: string }[] = [];
    if (!formData.policyName.trim()) missing.push({ label: "Policy Name", tab: "basic" });
    if (!formData.effectiveFrom) missing.push({ label: "Start Date", tab: "basic" });
    return missing;
  }, [formData.policyName, formData.effectiveFrom]);

  const openTabAndScroll = (tabId: string) => {
    setExpandedTab((prev) => (prev === tabId ? null : tabId));
    setTimeout(() => {
      tabRefs.current[tabId]?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const columns = useMemo(
    () => [
      {
        Header: "Policy Name",
        accessor: "policyName",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-900 dark:text-white">{value}</span>
        ),
      },
      {
        Header: "Structure",
        accessor: "salaryStructure",
        Cell: ({ value }: any) => (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-md font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
            {value}
          </span>
        ),
      },
      { Header: "Pay Frequency", accessor: "payFrequency" },
      {
        Header: "Start Date",
        accessor: "startDate",
        Cell: ({ value }: any) => <span>{formatDate(value)}</span>,
      },
      {
        Header: "End Date",
        accessor: "endDate",
        Cell: ({ value }: any) => <span>{formatDate(value)}</span>,
      },
      {
        Header: "Status",
        accessor: "status",
        Cell: ({ value }: any) => {
          const cfg: Record<string, { color: string; Icon: React.ElementType }> = {
            active: {
              color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
              Icon: CheckCircle,
            },
            inactive: {
              color: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
              Icon: XCircle,
            },
            draft: {
              color: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
              Icon: AlertCircle,
            },
          };
          const { color, Icon } = cfg[value] ?? cfg.draft;
          return (
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-md font-semibold ${color}`}>
              <Icon className="w-3 h-3" />
              {value ? value.charAt(0).toUpperCase() + value.slice(1) : "Draft"}
            </span>
          );
        },
      },
      {
        Header: "Actions",
        accessor: "UTD",
        Cell: ({ row }: any) => (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleEditClick(row.original.UTD)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-md font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 rounded-md transition-colors"
              title="Edit Policy"
            >
              <Edit className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => handleDelete(row.original.UTD)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-md font-medium text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 dark:bg-rose-900/30 dark:text-rose-300 rounded-md transition-colors"
              title="Delete Policy"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        ),
      },
    ],
    [user?.Comp_Code]
  );

  const WageBaseBuilder = ({
    label,
    stateKey,
    value,
  }: {
    label: string;
    stateKey: keyof SalaryPolicyData;
    value: WageBaseItem[];
  }) => (
    <div>
      <label className="block text-sm font-bold text-slate-800 dark:text-white mb-3 uppercase">
        {label}
      </label>
      <div className="mb-3 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm font-mono text-indigo-600 dark:text-indigo-300">
        {label.replace(" Applicable Wages", "")} Wages ={" "}
        {value.length === 0 ? (
          <span className="text-slate-400">0</span>
        ) : (
          value.map((item, idx) => (
            <span key={idx}>
              {idx === 0 ? "" : ` ${item.operator} `}
              {item.component}
            </span>
          ))
        )}
      </div>
      <div className="space-y-2">
        {value.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2">
            {idx === 0 ? (
              <span className="w-20 text-center text-xs text-slate-400">Base</span>
            ) : (
              <select
                value={item.operator}
                onChange={(e) => {
                  const u = [...value];
                  u[idx] = { ...u[idx], operator: e.target.value };
                  set(stateKey as string, u);
                }}
                className={`${inputClass} !w-20`}
              >
                <option value="+">+</option>
                <option value="-">−</option>
              </select>
            )}
            <select
              value={item.component}
              onChange={(e) => {
                const u = [...value];
                u[idx] = { ...u[idx], component: e.target.value };
                set(stateKey as string, u);
              }}
              className={`${inputClass} flex-1`}
            >
              {WAGE_COMPONENTS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => set(stateKey as string, value.filter((_, i) => i !== idx))}
              className="px-3 h-9 flex items-center justify-center rounded-lg bg-rose-100 text-rose-600 text-xs font-semibold hover:bg-rose-200"
            >
              REMOVE
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() =>
          set(stateKey as string, [...value, { component: "EarnBasic", operator: "+" }])
        }
        className="mt-3 flex items-center gap-1 text-sm text-indigo-600 hover:underline font-medium"
      >
        <span className="text-lg font-bold">+</span> Add Component
      </button>
    </div>
  );

  const Divider = () => (
    <div className="border-t border-slate-200 dark:border-slate-700" />
  );

  const renderTabContent = () => {
    switch (expandedTab) {
      case "basic":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Einput
                title="Policy Name"
                redlabel="*"
                type="text"
                name="policyName"
                value={formData.policyName}
                handleInputChange={(_n: string, v: string) => set("policyName", v)}
                placeholder="e.g., Standard Salary Policy 2026"
              />
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  rows={2}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder="Enter policy description"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Einput
                title="Start Date"
                redlabel="*"
                type="date"
                name="effectiveFrom"
                value={formData.effectiveFrom}
                handleInputChange={(_n: string, v: string) => set("effectiveFrom", v)}
              />
              <Einput
                title="End Date"
                type="date"
                name="effectiveTo"
                value={formData.effectiveTo}
                handleInputChange={(_n: string, v: string) => set("effectiveTo", v)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Eselect
                title="Salary Structure"
                redlabel="*"
                name="salaryStructure"
                option={[
                  { value: "monthly_fixed", label: "Monthly Fixed" },
                  { value: "ctc_based", label: "CTC Based" },
                  { value: "daily_wage", label: "Daily Wage" },
                ]}
                initialValue={formData.salaryStructure}
                handleInputChange={(_n: string, v: string) => set("salaryStructure", v)}
              />
              <Eselect
                title="Pay Frequency"
                redlabel="*"
                name="payFrequency"
                option={[{ value: "monthly", label: "Monthly" }]}
                initialValue={formData.payFrequency}
                handleInputChange={(_n: string, v: string) => set("payFrequency", v)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Eselect
                title="Payroll Calendar"
                name="payrollCalendar"
                option={[
                  { value: "calendar", label: "Calendar Year (Jan–Dec)" },
                  { value: "financial", label: "Financial Year (Apr–Mar)" },
                ]}
                initialValue={formData.payrollCalendar}
                handleInputChange={(_n: string, v: string) => set("payrollCalendar", v)}
              />
              <Eselect
                title="Employee Type"
                name="employeeType"
                option={[
                  { value: "all", label: "All Employees" },
                  { value: "permanent", label: "Permanent" },
                  { value: "contract", label: "Contract" },
                  { value: "probation", label: "Probation" },
                  { value: "trainee", label: "Trainee" },
                ]}
                initialValue={formData.employeeType}
                handleInputChange={(_n: string, v: string) => set("employeeType", v)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2 uppercase">
                Location
              </label>
              <div className="mb-3">
                <Einput
                  title=""
                  type="text"
                  name="locationSearch"
                  value={locationSearch}
                  handleInputChange={(_n: string, v: string) => setLocationSearch(v)}
                  placeholder="Search Location..."
                />
              </div>
              <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-3">
                <label className="flex items-center gap-2 cursor-pointer border-b border-slate-200 dark:border-slate-700 pb-2 mb-3 font-semibold">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-indigo-600"
                    checked={
                      locations.length > 0 && formData.location.length === locations.length
                    }
                    onChange={(e) => {
                      const updated = e.target.checked
                        ? locations.map((l) => l.value)
                        : [];
                      set("location", updated);
                    }}
                  />
                  <span className="text-sm text-slate-900 dark:text-white">Select All</span>
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 h-56 overflow-y-auto">
                  {locations
                    .filter((l) =>
                      l.label?.toLowerCase().includes(locationSearch.toLowerCase())
                    )
                    .map((loc) => (
                      <label
                        key={loc.value}
                        className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer border-2 transition-all hover:border-indigo-500 ${
                          formData.location.includes(loc.value)
                            ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                            : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="w-4 h-4 accent-indigo-600 flex-shrink-0 cursor-pointer"
                          checked={formData.location.includes(loc.value)}
                          onChange={(e) => {
                            const updated = e.target.checked
                              ? [...formData.location, loc.value]
                              : formData.location.filter((v) => v !== loc.value);
                            set("location", updated);
                          }}
                        />
                        <span className="text-sm font-medium truncate text-slate-800 dark:text-white">
                          {loc.label}
                        </span>
                      </label>
                    ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-xl">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white uppercase">
                  Policy Active Status
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Toggle to enable or disable this policy
                </p>
              </div>
              <Switch
                checked={formData.isActive}
                onChange={() => set("isActive", !formData.isActive)}
              />
            </div>
          </div>
        );

      case "earnings":
        return (
          <div className="space-y-6">
            <div className="border border-slate-200 dark:border-slate-700 p-6 rounded-xl">
              <p className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider">
                Salary Structure Source
              </p>
              <div className="flex flex-col md:flex-row gap-6">
                {[
                  { val: "employee_master", label: "As Per Employee Master Salary Structure" },
                  { val: "ctc_based", label: "Configuration Based On CTC" },
                ].map((opt) => (
                  <label key={opt.val} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-indigo-600"
                      checked={formData.salaryConfigMode === opt.val}
                      onChange={() => set("salaryConfigMode", opt.val)}
                    />
                    <span className="text-sm text-slate-800 dark:text-white">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {formData.salaryConfigMode === "ctc_based" && (
              <>
                <div className="border border-slate-200 dark:border-slate-700 p-6 rounded-xl">
                  <p className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider">
                    Earning Components
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700">
                          {["Component", "Type", "Value", "% of", "Taxable", "Active"].map((h) => (
                            <th
                              key={h}
                              className="text-left py-2 px-3 font-bold text-slate-700 dark:text-white uppercase text-xs"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {formData.earningComponents.map((comp, idx) => (
                          <tr key={comp.code}>
                            <td className="py-3 px-3">
                              <p className="font-bold text-slate-900 dark:text-white">{comp.name}</p>
                              <p className="text-xs text-slate-400">{comp.code}</p>
                            </td>
                            {comp.code === "SPECIAL" ? (
                              <>
                                <td className="text-center text-slate-400">—</td>
                                <td className="text-center text-slate-400">—</td>
                                <td className="text-center text-slate-400">—</td>
                                <td className="text-center text-slate-400">—</td>
                              </>
                            ) : (
                              <>
                                <td className="py-3 px-3">
                                  <select
                                    value={comp.calcType}
                                    onChange={(e) => {
                                      const u = [...formData.earningComponents];
                                      u[idx] = {
                                        ...u[idx],
                                        calcType: e.target.value as "flat" | "percentage",
                                      };
                                      set("earningComponents", u);
                                    }}
                                    className={`${inputClass} py-1.5`}
                                  >
                                    <option value="percentage">%</option>
                                    <option value="flat">Flat ₹</option>
                                  </select>
                                </td>
                                <td className="py-3 px-3">
                                  <input
                                    type="number"
                                    value={comp.value}
                                    onChange={(e) => {
                                      const u = [...formData.earningComponents];
                                      u[idx] = { ...u[idx], value: e.target.value };
                                      set("earningComponents", u);
                                    }}
                                    placeholder="Value"
                                    className={`${inputClass} py-1.5`}
                                  />
                                </td>
                                <td className="py-3 px-3">
                                  {comp.calcType === "percentage" ? (
                                    <select
                                      value={comp.percentageOf}
                                      onChange={(e) => {
                                        const u = [...formData.earningComponents];
                                        u[idx] = { ...u[idx], percentageOf: e.target.value };
                                        set("earningComponents", u);
                                      }}
                                      className={`${inputClass} py-1.5`}
                                    >
                                      <option value="ctc">CTC</option>
                                      <option value="gross">Gross</option>
                                    </select>
                                  ) : (
                                    <span className="text-slate-400 text-xs px-3">—</span>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-center">
                                  <input
                                    type="checkbox"
                                    checked={comp.taxable}
                                    className="w-4 h-4 cursor-pointer accent-indigo-600"
                                    onChange={(e) => {
                                      const u = [...formData.earningComponents];
                                      u[idx] = { ...u[idx], taxable: e.target.checked };
                                      set("earningComponents", u);
                                    }}
                                  />
                                </td>
                              </>
                            )}
                            <td className="py-3 px-3 text-center">
                              <Switch
                                checked={comp.enabled}
                                onChange={() => {
                                  const u = [...formData.earningComponents];
                                  u[idx] = { ...u[idx], enabled: !u[idx].enabled };
                                  set("earningComponents", u);
                                }}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {formData.earningComponents.some((x) => x.code === "SPECIAL" && x.enabled) && (
                  <div className="border border-slate-200 dark:border-slate-700 p-6 rounded-xl">
                    <div className="flex justify-between items-center mb-4">
                      <p className="text-sm font-bold text-slate-900 dark:text-white uppercase">
                        Special Allowance Breakup
                      </p>
                      <AButton
                        type="button"
                        variant="primary"
                        onClick={() =>
                          set("specialAllowances", [
                            ...formData.specialAllowances,
                            {
                              allowanceName: "",
                              calcType: "percentage",
                              value: "",
                              percentageOf: "basic",
                              taxable: true,
                            },
                          ])
                        }
                      >
                        + Add Row
                      </AButton>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700">
                            {["Allowance Name", "Type", "Value", "% Of", "Taxable", "Action"].map(
                              (h) => (
                                <th
                                  key={h}
                                  className="text-left p-2 font-bold text-slate-700 dark:text-white uppercase text-xs"
                                >
                                  {h}
                                </th>
                              )
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {formData.specialAllowances.map((row, idx) => (
                            <tr
                              key={idx}
                              className="border-b border-slate-200 dark:border-slate-700"
                            >
                              <td className="p-2">
                                <input
                                  type="text"
                                  placeholder="Allowance Name"
                                  value={row.allowanceName}
                                  className={inputClass}
                                  onChange={(e) => {
                                    const u = [...formData.specialAllowances];
                                    u[idx] = { ...u[idx], allowanceName: e.target.value };
                                    set("specialAllowances", u);
                                  }}
                                />
                              </td>
                              <td className="p-2">
                                <select
                                  value={row.calcType}
                                  className={inputClass}
                                  onChange={(e) => {
                                    const u = [...formData.specialAllowances];
                                    u[idx] = { ...u[idx], calcType: e.target.value };
                                    set("specialAllowances", u);
                                  }}
                                >
                                  <option value="percentage">%</option>
                                  <option value="flat">Flat ₹</option>
                                </select>
                              </td>
                              <td className="p-2">
                                <input
                                  type="number"
                                  value={row.value}
                                  className={inputClass}
                                  onChange={(e) => {
                                    const u = [...formData.specialAllowances];
                                    u[idx] = { ...u[idx], value: e.target.value };
                                    set("specialAllowances", u);
                                  }}
                                />
                              </td>
                              <td className="p-2">
                                {row.calcType === "percentage" ? (
                                  <select
                                    value={row.percentageOf}
                                    className={inputClass}
                                    onChange={(e) => {
                                      const u = [...formData.specialAllowances];
                                      u[idx] = { ...u[idx], percentageOf: e.target.value };
                                      set("specialAllowances", u);
                                    }}
                                  >
                                    <option value="basic">Basic</option>
                                    <option value="ctc">CTC</option>
                                    <option value="gross">Gross</option>
                                  </select>
                                ) : (
                                  <span className="text-slate-400 text-sm">—</span>
                                )}
                              </td>
                              <td className="text-center">
                                <input
                                  type="checkbox"
                                  checked={row.taxable}
                                  className="w-4 h-4 cursor-pointer accent-indigo-600"
                                  onChange={(e) => {
                                    const u = [...formData.specialAllowances];
                                    u[idx] = { ...u[idx], taxable: e.target.checked };
                                    set("specialAllowances", u);
                                  }}
                                />
                              </td>
                              <td className="text-center">
                                <button
                                  type="button"
                                  className="px-3 py-1.5 bg-rose-100 text-rose-600 rounded-lg text-xs font-semibold"
                                  onClick={() =>
                                    set(
                                      "specialAllowances",
                                      formData.specialAllowances.filter((_, i) => i !== idx)
                                    )
                                  }
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        );

      case "deductions":
        return (
          <div className="space-y-5">
            {/* PF */}
            <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    Provident Fund (PF)
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Employee & Employer PF contribution
                  </p>
                </div>
                <Switch
                  checked={formData.pfApplicable}
                  onChange={() => set("pfApplicable", !formData.pfApplicable)}
                />
              </div>
              {formData.pfApplicable && (
                <div className="px-6 pb-6 pt-4 space-y-6">
                  <WageBaseBuilder
                    label="PF Applicable Wages"
                    stateKey="pfPremBase"
                    value={formData.pfPremBase}
                  />
                  <Divider />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mb-3 uppercase">
                      Employee PF
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Eselect
                        title="PF Employee Rate (%)"
                        name="pfEmpRate"
                        option={pfPercOption}
                        initialValue={formData.pfEmpRate}
                        handleInputChange={(_n: string, v: string) => set("pfEmpRate", v)}
                      />
                      <Einput
                        title="Cap Amount (₹)"
                        type="number"
                        name="pfEmpCap"
                        value={formData.pfEmpCap}
                        handleInputChange={(_n: string, v: string) => set("pfEmpCap", v)}
                        placeholder="e.g. 1800"
                      />
                    </div>
                  </div>
                  <Divider />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mb-3 uppercase">
                      EPS — Employee Pension Scheme
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Einput
                        title="EPS Rate (%)"
                        type="number"
                        name="pfEpsRate"
                        value={formData.pfEpsRate}
                        handleInputChange={(_n: string, v: string) => set("pfEpsRate", v)}
                        placeholder="e.g. 8.33"
                      />
                      <Einput
                        title="EPS Cap (₹)"
                        type="number"
                        name="pfEpsCap"
                        value={formData.pfEpsCap}
                        handleInputChange={(_n: string, v: string) => set("pfEpsCap", v)}
                        placeholder="e.g. 1250"
                      />
                    </div>
                  </div>
                  <Divider />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mb-3 uppercase">
                      EPF — Employer Provident Fund
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Einput
                        title="EPF Rate (%)"
                        type="number"
                        name="pfEpfRate"
                        value={formData.pfEpfRate}
                        handleInputChange={(_n: string, v: string) => set("pfEpfRate", v)}
                        placeholder="e.g. 3.67"
                      />
                      <Einput
                        title="EPF Cap (₹)"
                        type="number"
                        name="pfEpfCap"
                        value={formData.pfEpfCap}
                        handleInputChange={(_n: string, v: string) => set("pfEpfCap", v)}
                        placeholder="e.g. 550"
                      />
                    </div>
                  </div>
                  <Divider />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mb-3 uppercase">
                      Admin Charges & EDLI
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <Einput
                        title="Admin Rate (%)"
                        type="number"
                        name="pfAdminRate"
                        value={formData.pfAdminRate}
                        handleInputChange={(_n: string, v: string) => set("pfAdminRate", v)}
                        placeholder="0.5"
                      />
                      <Einput
                        title="Admin Cap (₹)"
                        type="number"
                        name="pfAdminCap"
                        value={formData.pfAdminCap}
                        handleInputChange={(_n: string, v: string) => set("pfAdminCap", v)}
                      />
                      <Einput
                        title="EDLI Rate (%)"
                        type="number"
                        name="pfEdliRate"
                        value={formData.pfEdliRate}
                        handleInputChange={(_n: string, v: string) => set("pfEdliRate", v)}
                        placeholder="0.5"
                      />
                      <Einput
                        title="EDLI Cap (₹)"
                        type="number"
                        name="pfEdliCap"
                        value={formData.pfEdliCap}
                        handleInputChange={(_n: string, v: string) => set("pfEdliCap", v)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ESI */}
            <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    Employee State Insurance (ESI)
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Applicable for gross salary ≤ ceiling amount
                  </p>
                </div>
                <Switch
                  checked={formData.esiApplicable}
                  onChange={() => set("esiApplicable", !formData.esiApplicable)}
                />
              </div>
              {formData.esiApplicable && (
                <div className="px-6 pb-6 pt-4 space-y-6">
                  <WageBaseBuilder
                    label="ESI Applicable Wages"
                    stateKey="esiWageBase"
                    value={formData.esiWageBase}
                  />
                  <Divider />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Einput
                      title="Employee Rate (%)"
                      type="number"
                      name="esiEmployeeRate"
                      value={formData.esiEmployeeRate}
                      handleInputChange={(_n: string, v: string) => set("esiEmployeeRate", v)}
                      placeholder="0.75"
                    />
                    <Einput
                      title="Employer Rate (%)"
                      type="number"
                      name="esiEmployerRate"
                      value={formData.esiEmployerRate}
                      handleInputChange={(_n: string, v: string) => set("esiEmployerRate", v)}
                      placeholder="3.25"
                    />
                    <Einput
                      title="Gross Salary Ceiling (₹)"
                      type="number"
                      name="esiCeiling"
                      value={formData.esiCeiling}
                      handleInputChange={(_n: string, v: string) => set("esiCeiling", v)}
                      placeholder="21000"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* PT */}
            <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    Professional Tax (PT)
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    State-wise professional tax deduction
                  </p>
                </div>
                <Switch
                  checked={formData.ptApplicable}
                  onChange={() => set("ptApplicable", !formData.ptApplicable)}
                />
              </div>
              {formData.ptApplicable && (
                <div className="px-6 pb-6 pt-4 space-y-6">
                  <WageBaseBuilder
                    label="PT Applicable Wages"
                    stateKey="ptWageBase"
                    value={formData.ptWageBase}
                  />
                  <Divider />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <CustomSelectSearch
                      title="Select State"
                      name="ptState"
                      options={stateOption}
                      value={formData.ptState}
                      handleInputChange={(n, v) => set(n, v)}
                    />
                  </div>
                  <Divider />
                  {/* Male Slabs */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-bold text-slate-900 dark:text-white uppercase">
                        PT Slabs For Male
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          set("ptSlabsMale", [
                            ...formData.ptSlabsMale,
                            { fromAmt: null, toAmt: null, taxAmt: null },
                          ])
                        }
                        className="text-sm text-indigo-600 hover:underline font-medium"
                      >
                        + Add Slab
                      </button>
                    </div>
                    <div className="space-y-2">
                      {formData.ptSlabsMale.map((slab, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-[1fr_1fr_1fr_40px] gap-2 items-center"
                        >
                          <input
                            type="number"
                            value={slab.fromAmt ?? ""}
                            placeholder="From"
                            className={inputClass}
                            onChange={(e) => {
                              const u = [...formData.ptSlabsMale];
                              u[idx] = {
                                ...u[idx],
                                fromAmt: e.target.value === "" ? null : Number(e.target.value),
                              };
                              set("ptSlabsMale", u);
                            }}
                          />
                          <input
                            type="number"
                            value={slab.toAmt ?? ""}
                            placeholder="To (blank = Above)"
                            className={inputClass}
                            onChange={(e) => {
                              const u = [...formData.ptSlabsMale];
                              u[idx] = {
                                ...u[idx],
                                toAmt: e.target.value === "" ? null : Number(e.target.value),
                              };
                              set("ptSlabsMale", u);
                            }}
                          />
                          <input
                            type="number"
                            value={slab.taxAmt ?? ""}
                            placeholder="PT Amt"
                            className={inputClass}
                            onChange={(e) => {
                              const u = [...formData.ptSlabsMale];
                              u[idx] = {
                                ...u[idx],
                                taxAmt: e.target.value === "" ? null : Number(e.target.value),
                              };
                              set("ptSlabsMale", u);
                            }}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              set(
                                "ptSlabsMale",
                                formData.ptSlabsMale.filter((_, i) => i !== idx)
                              )
                            }
                            className="w-8 h-8 flex items-center justify-center rounded bg-rose-100 text-rose-600 text-sm font-semibold"
                          >
                            -
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-center py-2">
                    <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-800 dark:text-white">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-indigo-600"
                        checked={sameAsMale}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setSameAsMale(checked);
                          if (checked) {
                            set(
                              "ptSlabsFemale",
                              formData.ptSlabsMale.map((slab) => ({ ...slab }))
                            );
                          }
                        }}
                      />
                      Same as Male
                    </label>
                  </div>

                  {/* Female Slabs */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-bold text-slate-900 dark:text-white uppercase">
                        PT Slabs For Female
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          set("ptSlabsFemale", [
                            ...formData.ptSlabsFemale,
                            { fromAmt: 0, toAmt: null, taxAmt: 0 },
                          ])
                        }
                        className="text-sm text-indigo-600 hover:underline font-medium"
                      >
                        + Add Slab
                      </button>
                    </div>
                    <div className="space-y-2">
                      {formData.ptSlabsFemale.map((slab, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-[1fr_1fr_1fr_40px] gap-2 items-center"
                        >
                          <input
                            type="number"
                            value={slab.fromAmt ?? ""}
                            placeholder="From"
                            className={inputClass}
                            onChange={(e) => {
                              const u = [...formData.ptSlabsFemale];
                              u[idx] = {
                                ...u[idx],
                                fromAmt: e.target.value === "" ? null : Number(e.target.value),
                              };
                              set("ptSlabsFemale", u);
                            }}
                          />
                          <input
                            type="number"
                            value={slab.toAmt ?? ""}
                            placeholder="To (blank = Above)"
                            className={inputClass}
                            onChange={(e) => {
                              const u = [...formData.ptSlabsFemale];
                              u[idx] = {
                                ...u[idx],
                                toAmt: e.target.value === "" ? null : Number(e.target.value),
                              };
                              set("ptSlabsFemale", u);
                            }}
                          />
                          <input
                            type="number"
                            value={slab.taxAmt ?? ""}
                            placeholder="PT Amt"
                            className={inputClass}
                            onChange={(e) => {
                              const u = [...formData.ptSlabsFemale];
                              u[idx] = {
                                ...u[idx],
                                taxAmt: e.target.value === "" ? null : Number(e.target.value),
                              };
                              set("ptSlabsFemale", u);
                            }}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              set(
                                "ptSlabsFemale",
                                formData.ptSlabsFemale.filter((_, i) => i !== idx)
                              )
                            }
                            className="w-8 h-8 flex items-center justify-center rounded bg-rose-100 text-rose-600 text-sm font-semibold"
                          >
                            -
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* LWF */}
            <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    Labour Welfare Fund (LWF)
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Small periodic statutory contribution
                  </p>
                </div>
                <Switch
                  checked={formData.lwfApplicable}
                  onChange={() => set("lwfApplicable", !formData.lwfApplicable)}
                />
              </div>
              {formData.lwfApplicable && (
                <div className="px-6 pb-6 pt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Eselect
                    title="Region"
                    name="lwfRegion"
                    option={salRegionOption}
                    initialValue={formData.lwfRegion}
                    handleInputChange={(_n: string, v: string) => set("lwfRegion", v)}
                  />
                  <Eselect
                    title="Deduction Frequency"
                    name="lwfFrequency"
                    option={[
                      { value: "monthly", label: "Monthly" },
                      { value: "half_yearly", label: "Half Yearly" },
                      { value: "yearly", label: "Yearly" },
                    ]}
                    initialValue={formData.lwfFrequency}
                    handleInputChange={(_n: string, v: string) => set("lwfFrequency", v)}
                  />
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5 uppercase">
                      Contribution Months
                    </label>
                    <select
                      multiple
                      value={formData.lwfMonth}
                      onChange={(e) => {
                        const values = Array.from(
                          e.target.selectedOptions,
                          (option) => option.value
                        );
                        set("lwfMonth", values);
                      }}
                      className={`${inputClass} h-36`}
                    >
                      {[
                        "January",
                        "February",
                        "March",
                        "April",
                        "May",
                        "June",
                        "July",
                        "August",
                        "September",
                        "October",
                        "November",
                        "December",
                      ].map((m, i) => (
                        <option key={m} value={String(i + 1)}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Einput
                    title="Employee Contribution (₹)"
                    type="number"
                    name="lwfEmployeeAmount"
                    value={formData.lwfEmployeeAmount}
                    handleInputChange={(_n: string, v: string) => set("lwfEmployeeAmount", v)}
                  />
                  <Einput
                    title="Employer Contribution (₹)"
                    type="number"
                    name="lwfEmployerAmount"
                    value={formData.lwfEmployerAmount}
                    handleInputChange={(_n: string, v: string) => set("lwfEmployerAmount", v)}
                  />
                  {formData.lwfContributionType === "variable" && (
                    <Einput
                      title="Salary Ceiling (₹)"
                      type="number"
                      name="lwfCeiling"
                      value={formData.lwfCeiling}
                      handleInputChange={(_n: string, v: string) => set("lwfCeiling", v)}
                    />
                  )}
                </div>
              )}
            </div>

            {/* EWF */}
            <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-800/40">
                <div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    Employee Welfare Fund (EWF)
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Applicable for gross salary ≤ ceiling amount
                  </p>
                </div>
                <Switch
                  checked={formData.ewfApplicable}
                  onChange={() => set("ewfApplicable", !formData.ewfApplicable)}
                />
              </div>
              {formData.ewfApplicable && (
                <div className="px-6 pb-6 pt-4 space-y-6">
                  <WageBaseBuilder
                    label="EWF Applicable Wages"
                    stateKey="ewfWageBase"
                    value={formData.ewfWageBase}
                  />
                  <Divider />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Einput
                      title="Employee Rate (%)"
                      type="number"
                      name="ewfEmployeeRate"
                      value={formData.ewfEmployeeRate}
                      handleInputChange={(_n: string, v: string) => set("ewfEmployeeRate", v)}
                      placeholder="0.75"
                    />
                    <Einput
                      title="Employer Rate (%)"
                      type="number"
                      name="ewfEmployerRate"
                      value={formData.ewfEmployerRate}
                      handleInputChange={(_n: string, v: string) => set("ewfEmployerRate", v)}
                      placeholder="3.25"
                    />
                    <Einput
                      title="Gross Salary Ceiling (₹)"
                      type="number"
                      name="ewfCeiling"
                      value={formData.ewfCeiling}
                      handleInputChange={(_n: string, v: string) => set("ewfCeiling", v)}
                      placeholder="21000"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "overtime":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 border border-slate-200 dark:border-slate-700 rounded-xl">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Overtime Applicable
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Enable overtime computation for eligible employees
                </p>
              </div>
              <Switch
                checked={formData.overtimeApplicable}
                onChange={() => set("overtimeApplicable", !formData.overtimeApplicable)}
              />
            </div>

            {formData.overtimeApplicable && (
              <div className="space-y-6 p-6 border border-slate-200 dark:border-slate-700 rounded-xl">
                <WageBaseBuilder
                  label="OT Applicable Wages"
                  stateKey="OTWageBase"
                  value={formData.OTWageBase}
                />
                <div className="flex flex-col md:flex-row gap-6">
                  {[
                    { val: "days", label: "Calculate By OT Days" },
                    { val: "hours", label: "Calculate By OT Hours" },
                  ].map((opt) => (
                    <label key={opt.val} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-indigo-600"
                        checked={formData.overtimeCalcType === opt.val}
                        onChange={() => set("overtimeCalcType", opt.val)}
                      />
                      <span className="text-sm text-slate-800 dark:text-white">{opt.label}</span>
                    </label>
                  ))}
                </div>
                <Divider />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Eselect
                    title="OT Rate (Multiplier)"
                    name="overtimeRate"
                    option={[
                      { value: "1", label: "1x (Single)" },
                      { value: "1.5", label: "1.5x (Time & Half)" },
                      { value: "2", label: "2x (Double)" },
                      { value: "custom", label: "Custom" },
                    ]}
                    initialValue={formData.overtimeRate}
                    handleInputChange={(_n: string, v: string) => set("overtimeRate", v)}
                  />
                  {formData.overtimeCalcType === "hours" ? (
                    <>
                      <Einput
                        title="Min Overtime Hours / Day"
                        type="number"
                        name="overtimeMinHoursPerDay"
                        value={formData.overtimeMinHoursPerDay}
                        handleInputChange={(_n: string, v: string) =>
                          set("overtimeMinHoursPerDay", v)
                        }
                      />
                      <Einput
                        title="Max Overtime Hours / Day"
                        type="number"
                        name="overtimeMaxHoursPerDay"
                        value={formData.overtimeMaxHoursPerDay}
                        handleInputChange={(_n: string, v: string) =>
                          set("overtimeMaxHoursPerDay", v)
                        }
                      />
                    </>
                  ) : (
                    <>
                      <Einput
                        title="Min Overtime Days / Month"
                        type="number"
                        name="overtimeMinDaysPerMonth"
                        value={formData.overtimeMinDaysPerMonth}
                        handleInputChange={(_n: string, v: string) =>
                          set("overtimeMinDaysPerMonth", v)
                        }
                      />
                      <Einput
                        title="Max Overtime Days / Month"
                        type="number"
                        name="overtimeMaxDaysPerMonth"
                        value={formData.overtimeMaxDaysPerMonth}
                        handleInputChange={(_n: string, v: string) =>
                          set("overtimeMaxDaysPerMonth", v)
                        }
                      />
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        );

      case "tax":
        return (
          <div className="space-y-6">
            <div className="p-6 border border-slate-200 dark:border-slate-700 rounded-xl">
              <WageBaseBuilder
                label="TDS Applicable Wages"
                stateKey="TDSWageBase"
                value={formData.TDSWageBase}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Eselect
                title="TDS Computation Frequency"
                name="taxCalcFrequency"
                option={[{ value: "monthly", label: "Monthly" }]}
                initialValue={formData.taxCalcFrequency}
                handleInputChange={(_n: string, v: string) => set("taxCalcFrequency", v)}
              />
              <Einput
                title="Education Cess Rate (%)"
                type="number"
                name="educationCessRate"
                value={formData.educationCessRate}
                handleInputChange={(_n: string, v: string) => set("educationCessRate", v)}
                placeholder="4"
              />
            </div>
          </div>
        );

      case "bonus":
        return (
          <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-800/40">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Bonus Applicable
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Statutory or performance-based bonus configuration
                </p>
              </div>
              <Switch
                checked={formData.bonusApplicable}
                onChange={() => set("bonusApplicable", !formData.bonusApplicable)}
              />
            </div>
            {formData.bonusApplicable && (
              <div className="px-6 pb-6 pt-4 space-y-4">
                <WageBaseBuilder
                  label="Bonus Applicable Wages"
                  stateKey="BonusWageBase"
                  value={formData.BonusWageBase}
                />
                <Divider />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Eselect
                    title="Bonus Type"
                    name="bonusType"
                    option={[
                      { value: "statutory", label: "Statutory Bonus" },
                      { value: "performance", label: "Performance Bonus" },
                      { value: "festival", label: "Festival Bonus" },
                    ]}
                    initialValue={formData.bonusType}
                    handleInputChange={(_n: string, v: string) => set("bonusType", v)}
                  />
                  <Einput
                    title="Bonus %"
                    type="number"
                    name="bonusPercentage"
                    value={formData.bonusPercentage}
                    handleInputChange={(_n: string, v: string) => set("bonusPercentage", v)}
                    placeholder="8.33"
                  />
                </div>
              </div>
            )}
          </div>
        );

      case "gratuity":
        return (
          <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-800/40">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Gratuity Applicable
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Statutory end-of-service benefit configuration
                </p>
              </div>
              <Switch
                checked={formData.gratuityApplicable}
                onChange={() => set("gratuityApplicable", !formData.gratuityApplicable)}
              />
            </div>
            {formData.gratuityApplicable && (
              <div className="px-6 pb-6 pt-4 space-y-6">
                <WageBaseBuilder
                  label="Gratuity Applicable Wages"
                  stateKey="GratuityWageBase"
                  value={formData.GratuityWageBase}
                />
                <Divider />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Einput
                    title="Gratuity Rate (%)"
                    type="number"
                    name="gratuityPercentage"
                    value={formData.gratuityPercentage}
                    handleInputChange={(_n: string, v: string) => set("gratuityPercentage", v)}
                    placeholder="4.81"
                  />
                  <Einput
                    title="Minimum Eligibility (Years)"
                    type="number"
                    name="gratuityMinYears"
                    value={formData.gratuityMinYears}
                    handleInputChange={(_n: string, v: string) => set("gratuityMinYears", v)}
                    placeholder="5"
                  />
                </div>
              </div>
            )}
          </div>
        );

      case "leaveEncashment":
        return (
          <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-800/40">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Leave Encashment Applicable
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Cash conversion of unused earned leaves
                </p>
              </div>
              <Switch
                checked={formData.leaveEncashmentApplicable}
                onChange={() =>
                  set("leaveEncashmentApplicable", !formData.leaveEncashmentApplicable)
                }
              />
            </div>
            {formData.leaveEncashmentApplicable && (
              <div className="px-6 pb-6 pt-4 space-y-6">
                <WageBaseBuilder
                  label="Leave Encashment Applicable Wages"
                  stateKey="LeaveEncashWageBase"
                  value={formData.LeaveEncashWageBase}
                />
                <Divider />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Einput
                    title="Max Encashable Days / Year"
                    type="number"
                    name="leaveEncashMaxDaysPerYear"
                    value={formData.leaveEncashMaxDaysPerYear}
                    handleInputChange={(_n: string, v: string) =>
                      set("leaveEncashMaxDaysPerYear", v)
                    }
                    placeholder="e.g. 30"
                  />
                </div>
                <Divider />
                <div className="flex flex-col md:flex-row gap-6">
                  {[
                    { val: "annual", label: "Annual (Year-End)" },
                    { val: "exit", label: "At Exit Only" },
                    { val: "both", label: "Both Annual & Exit" },
                  ].map((opt) => (
                    <label key={opt.val} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-indigo-600"
                        checked={formData.leaveEncashPayoutFrequency === opt.val}
                        onChange={() => set("leaveEncashPayoutFrequency", opt.val)}
                      />
                      <span className="text-sm text-slate-800 dark:text-white">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  if (view === "list") {
    return (
      <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0B1220] p-4 md:p-6">
        {loading && <HashloaderComponent />}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Salary policies
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Create and manage salary policies — earnings, deductions, statutory, overtime and tax.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <AButton
              type="button"
              variant="primary"
              onClick={() => {
                setFormData(defaultForm);
                setEditingPolicy(null);
                setExpandedTab("basic");
                setView("form");
              }}
            >
              + Create policy
            </AButton>
            <AButton
              type="button"
              variant="outline"
              onClick={() => window.history.back()}
            >
              ← Back
            </AButton>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <StatCard
            title="Policies"
            count={kpiStats.total}
            uppercase={false}
            iconBox={false}
            icon={<span className="inline-block w-3 h-3 rounded-full bg-indigo-500" />}
            titleClassName="!text-lg !font-medium !text-slate-500 dark:!text-slate-400"
            countClassName="!text-3xl !font-bold !text-slate-900 dark:!text-white !mt-1"
            className="!bg-white dark:!bg-slate-900 !border-slate-200 dark:!border-slate-700 !py-3 !px-4 !min-h-0"
          />
          <StatCard
            title="Active"
            count={kpiStats.active}
            uppercase={false}
            iconBox={false}
            icon={<span className="inline-block w-3 h-3 rounded-full bg-emerald-500" />}
            titleClassName="!text-lg !font-medium !text-slate-500 dark:!text-slate-400"
            countClassName="!text-3xl !font-bold !text-slate-900 dark:!text-white !mt-1"
            className="!bg-white dark:!bg-slate-900 !border-slate-200 dark:!border-slate-700 !py-3 !px-4 !min-h-0"
          />
          <StatCard
            title="Ending in 30 days"
            count={kpiStats.endingSoon}
            uppercase={false}
            iconBox={false}
            icon={<span className="inline-block w-3 h-3 rounded-full bg-yellow-600" />}
            titleClassName="!text-lg !font-medium !text-slate-500 dark:!text-slate-400"
            countClassName="!text-3xl !font-bold !text-slate-900 dark:!text-white !mt-1"
            className="!bg-white dark:!bg-slate-900 !border-slate-200 dark:!border-slate-700 !py-3 !px-4 !min-h-0"
          />
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {policyTableData.length} salary policies
            </span>
          </div>
          <ServiceTablePagination
            columns={columns}
            data={policyTableData}
            onRowDoubleClick={(row: any) => handleEditClick(row.UTD)}
            filterPosition="FilterData"
            numericFilterColumns={[]}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0B1220] p-4 md:p-6">
      {loading && <HashloaderComponent />}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            {editingPolicy ? "Edit Salary Policy" : "Create Salary Policy"}
          </h1>
          <p className="text-base text-slate-500 dark:text-slate-400 mt-1">
            Configure earnings, deductions, statutory and tax settings
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {editingPolicy && (
            <AButton type="button" variant="outline" onClick={fetchPolicyLogs}>
              History
            </AButton>
          )}
          <AButton
            type="button"
            variant="outline"
            onClick={() => setShowPreviewModal(true)}
          >
            <Eye className="w-4 h-4" />
            Preview
          </AButton>
          <AButton
            type="button"
            variant="primary"
            onClick={editingPolicy ? handleUpdate : handleSave}
            disabled={loading}
          >
            {loading ? "Saving..." : editingPolicy ? "Update Policy" : "Save Policy"}
          </AButton>
          <AButton
            type="button"
            variant="outline"
            onClick={() => {
              setView("list");
              setEditingPolicy(null);
              setFormData(defaultForm);
            }}
          >
            Close
          </AButton>
        </div>
      </div>

      {missingRequiredFields.length > 0 && (
        <div className="mb-5 rounded-lg border border-yellow-200 dark:border-yellow-800/60 bg-yellow-100/70 dark:bg-yellow-900/20 px-4 py-3">
          <div className="flex items-center gap-2 text-md font-semibold text-yellow-800 dark:text-yellow-300 mb-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              {missingRequiredFields.length} required{" "}
              {missingRequiredFields.length === 1 ? "field" : "fields"} still empty — fill these before saving.
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {missingRequiredFields.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setExpandedTab(item.tab);
                  setTimeout(() => {
                    tabRefs.current[item.tab]?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }, 80);
                }}
                className="px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isExpanded = expandedTab === tab.id;
          const isBasic = tab.id === "basic";
          const basicCompleted = 2 - missingRequiredFields.length;
          return (
            <div
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              className="scroll-mt-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden"
            >
              <button
                type="button"
                onClick={() => openTabAndScroll(tab.id)}
                className="w-full px-4 sm:px-7 py-4 sm:py-6 flex items-center justify-between gap-3 sm:gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex items-center gap-3 sm:gap-5 min-w-0 flex-1 overflow-hidden">
                  <div className="p-2 sm:p-3 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0">
                    <Icon className={`w-5 h-5 sm:w-7 sm:h-7 ${tab.color}`} />
                  </div>
                  <div className="text-left min-w-0 flex-1">
                    <span className="text-base sm:text-2xl font-bold text-slate-900 dark:text-white block truncate">
                      {tab.label}
                    </span>
                    <p className="text-xs sm:text-base text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 break-words">
                      {tab.proTip}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  {isBasic ? (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-sm font-semibold whitespace-nowrap ${
                        basicCompleted === 2
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                      }`}
                    >
                      {basicCompleted} / 2
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-sm font-semibold whitespace-nowrap bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                      Optional
                    </span>
                  )}
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-3">{renderTabContent()}</div>
                    <div className="lg:col-span-1">
                      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 sticky top-4">
                        <div className="flex items-center gap-2.5 mb-3">
                          <Lightbulb className="w-6 h-6 text-amber-500" />
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            Pro Tips
                          </h3>
                        </div>
                        <p className="text-sm font-semibold text-slate-500 uppercase mb-4">
                          {proTips[tab.id]?.title || "Tips"}
                        </p>
                        <ul className="space-y-3">
                          {proTips[tab.id]?.tips.map((tip, index) => (
                            <li
                              key={index}
                              className="flex items-start gap-2.5 p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 text-md text-slate-700 dark:text-slate-300"
                            >
                              <span className="font-bold text-indigo-600">{index + 1}.</span>
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-5xl max-h-[85vh] overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col">
            <div className="px-6 py-4 flex justify-between items-center border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Policy Change History
                </h2>
                <p className="text-md text-slate-500">
                  View all modifications made to this policy
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLogModal(false)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-auto flex-1 p-6 space-y-4">
              {policyLogs.length === 0 ? (
                <p className="text-center text-slate-500 py-8">
                  No history available for this policy
                </p>
              ) : (
                policyLogs.map((log, index) => (
                  <div
                    key={index}
                    className="border border-slate-200 dark:border-slate-700 rounded-xl p-4"
                  >
                    <p className="font-bold text-slate-900 dark:text-white mb-3">
                      Change #{policyLogs.length - index}
                    </p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-md">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700 text-left">
                            <th className="py-2 px-3">Field</th>
                            <th className="py-2 px-3">Previous Value</th>
                            <th className="py-2 px-3">New Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(log.changes || {}).map(
                            ([field, values]: any, rowIndex) => (
                              <tr
                                key={rowIndex}
                                className="border-b border-slate-100 dark:border-slate-800"
                              >
                                <td className="py-2 px-3 font-medium">{field}</td>
                                <td className="py-2 px-3 text-rose-600">{String(values.old)}</td>
                                <td className="py-2 px-3 text-emerald-600">
                                  {String(values.new)}
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <span className="text-md text-slate-500">
                Total revisions: <strong>{policyLogs.length}</strong>
              </span>
              <AButton
                type="button"
                variant="outline"
                onClick={() => setShowLogModal(false)}
              >
                Close
              </AButton>
            </div>
          </div>
        </div>
      )}

      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col">
            <div className="px-6 py-4 flex justify-between items-center border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Policy Preview
                </h2>
                <p className="text-md text-slate-500">
                  Review all salary policy configuration details
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6">
              {[
                {
                  section: "Basic Information",
                  fields: {
                    "Policy Name": formData.policyName || "Not set",
                    "Salary Structure": formData.salaryStructure,
                    "Pay Frequency": formData.payFrequency,
                    "Payroll Calendar": formData.payrollCalendar,
                    "Employee Type": formData.employeeType,
                    "Start Date": formatDate(formData.effectiveFrom),
                    "End Date": formatDate(formData.effectiveTo),
                    Status: formData.isActive ? "Active" : "Inactive",
                  },
                },
                {
                  section: "Statutory",
                  fields: {
                    PF: formData.pfApplicable
                      ? `Yes (Emp ${formData.pfEmpRate}%, EPS ${formData.pfEpsRate}%, EPF ${formData.pfEpfRate}%)`
                      : "No",
                    ESI: formData.esiApplicable
                      ? `Yes (Emp ${formData.esiEmployeeRate}%, Er ${formData.esiEmployerRate}%, Ceil ₹${formData.esiCeiling})`
                      : "No",
                    PT: formData.ptApplicable
                      ? `Yes (${formData.ptState || "State not set"}, ${formData.ptSlabsMale.length} male slabs, ${formData.ptSlabsFemale.length} female slabs)`
                      : "No",
                    LWF: formData.lwfApplicable ? `Yes (${formData.lwfFrequency})` : "No",
                    EWF: formData.ewfApplicable
                      ? `Yes (Emp ${formData.ewfEmployeeRate}%, Er ${formData.ewfEmployerRate}%, Ceil ₹${formData.ewfCeiling})`
                      : "No",
                    OT: formData.overtimeApplicable
                      ? `Yes (${formData.overtimeRate}x)`
                      : "No",
                    Bonus: formData.bonusApplicable
                      ? `Yes (${formData.bonusPercentage}%, ${formData.bonusType})`
                      : "No",
                    Gratuity: formData.gratuityApplicable
                      ? `Yes (${formData.gratuityPercentage}%, Min ${formData.gratuityMinYears} yrs)`
                      : "No",
                    "Leave Encashment": formData.leaveEncashmentApplicable
                      ? `Yes (Max ${formData.leaveEncashMaxDaysPerYear} days/yr, ${formData.leaveEncashPayoutFrequency})`
                      : "No",
                    "Education Cess": `${formData.educationCessRate}%`,
                  },
                },
              ].map(({ section, fields }) => (
                <div key={section}>
                  <h3 className="text-md font-bold text-slate-900 dark:text-white uppercase mb-3 border-b border-slate-200 dark:border-slate-700 pb-2">
                    {section}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.entries(fields).map(([label, value]) => (
                      <div
                        key={label}
                        className="flex justify-between items-start gap-4 p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200/70 dark:border-slate-700"
                      >
                        <span className="text-md font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                          {label}:
                        </span>
                        <span className="text-md font-medium text-slate-900 dark:text-white text-right break-words">
                          {String(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
