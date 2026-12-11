"use client";
import React, { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import {
  Settings,
  FileText,
  CreditCard,
  ArrowRight,
  Eye,
  Plus,
  Edit,
  Trash2,
  Ban,
  Timer,
  CalendarDays,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  AlertCircle,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react";

import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import Switch from "@/components/atoms/Switch";
import { StatCard } from "@/components/Templates/card";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";
import { useCurrentUser } from "@/app/hooks/use-current-user";

type LeaveType = {
  Misc_Code: string;
  MISC_NAME: string;
  Misc_Abbr: string;
  IS_PAID: number;
  DESCRIPTION: string;
};

type PolicyData = {
  policyName: string;
  effectiveFrom: string;
  effectiveTo: string;
  description: string;
  isActive: boolean;
  leaveCode: string;
  leaveValue: string;
  empType: string[];
  leaveCalendar: string;
  yearEndClose: string;
  allowNextCalendarLeave: boolean;
  location: string[];

  leaveFromValue: string;
  leaveFromPeriod: string;
  leaveFromOption: string;
  leaveGeneratedCount: string;
  includePreviousPeriod: boolean;
  noOfLeaveBasedOn: string;
  basisType: string;
  proRataDays: string;
  fixedDate: string;

  punchTypeEnabled: boolean;
  punchTypeCodes: string[];
  punchTypeLeaveValue: string;
  skipJoiningMonth: boolean;
  esiZeroOnly: boolean;

  allotFromValue: string;
  allotFromPeriod: string;
  allotFromOption: string;
  leaveBalanceVisibility: string;
  minLeaveDays: string;
  maxLeaveDays: string;
  advanceNoticeRequired: string;
  backdatedLeaveAllowed: boolean;
  backdatedDays: string;
  futureLeaveAllowed: boolean;
  futureDays: string;
  proofOfLeave: string;

  minGapBetweenApplications: string;
  maxInstancesPerYear: string;
  maxLeavesPerMonth: string;
  leavePatterns: {
    holidayLeaveHoliday: boolean;
    leaveHolidayLeave: boolean;
    weekOffLeaveWeekOff: boolean;
    leaveWeekOffLeave: boolean;
    weekOffHolidayLeaveWeekOffHoliday: boolean;
    othLeaveLeaveOth: boolean;
  };

  carryForwardAllowed: boolean;
  carryForwardMaximum: string;
  monthEndAction: "carry" | "lapse" | "encash";
  monthEndProcessTiming: "current_month_end" | "next_month";
  monthEndProcessDay: string;
  yearEndAction: "carry" | "lapse" | "encash" | "no_action";
  yearEndProcessTiming: "current_month_end" | "next_month";
  yearEndProcessDay: string;

  encashmentAllowed: boolean;
  encashmentMinBalance: string;
  encashmentMaxLimit: string;
  encashmentFormula: string;
  encashmentFrequency: string;

  expiryAllowed: boolean;
  expiryFrequency: string;
  expiryLimit: string;
  autoLapseProcess: string;
};

type PolicyTableData = {
  id: string;
  policyName: string;
  leaveType: string;
  leaveTypeCode: string;
  startDate: string;
  endDate: string;
  status: "active" | "inactive" | "draft";
  assignedEmployees: number;
};

const initialFormState: PolicyData = {
  policyName: "",
  effectiveFrom: "",
  effectiveTo: "",
  description: "",
  isActive: true,
  leaveCode: "",
  leaveValue: "",
  empType: [],
  leaveCalendar: "calendar",
  yearEndClose: "automatic",
  allowNextCalendarLeave: false,
  location: [],
  leaveFromValue: "",
  leaveFromPeriod: "monthly",
  leaveFromOption: "doj",
  leaveGeneratedCount: "",
  includePreviousPeriod: false,
  noOfLeaveBasedOn: "attendance_present",
  basisType: "oncompletion",
  proRataDays: "",
  fixedDate: "",
  punchTypeEnabled: false,
  punchTypeCodes: [],
  punchTypeLeaveValue: "",
  skipJoiningMonth: false,
  esiZeroOnly: false,
  allotFromValue: "",
  allotFromPeriod: "months",
  allotFromOption: "doj",
  leaveBalanceVisibility: "before",
  minLeaveDays: "",
  maxLeaveDays: "",
  advanceNoticeRequired: "0",
  backdatedLeaveAllowed: false,
  backdatedDays: "",
  futureLeaveAllowed: false,
  futureDays: "",
  proofOfLeave: "not_required",
  minGapBetweenApplications: "",
  maxInstancesPerYear: "",
  maxLeavesPerMonth: "",
  leavePatterns: {
    holidayLeaveHoliday: false,
    leaveHolidayLeave: false,
    weekOffLeaveWeekOff: false,
    leaveWeekOffLeave: false,
    weekOffHolidayLeaveWeekOffHoliday: false,
    othLeaveLeaveOth: false,
  },
  carryForwardAllowed: false,
  carryForwardMaximum: "",
  monthEndAction: "lapse",
  monthEndProcessTiming: "current_month_end",
  monthEndProcessDay: "",
  yearEndAction: "no_action",
  yearEndProcessTiming: "current_month_end",
  yearEndProcessDay: "",
  encashmentAllowed: false,
  encashmentMinBalance: "",
  encashmentMaxLimit: "",
  encashmentFormula: "",
  encashmentFrequency: "yearly",
  expiryAllowed: false,
  expiryFrequency: "annually",
  expiryLimit: "",
  autoLapseProcess: "lapse",
};

export default function LeaveManagement() {
  const user = useCurrentUser();
  const [view, setView] = useState<"list" | "form">("list");
  const [expandedTab, setExpandedTab] = useState<string | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [locations, setLocations] = useState<{ value: string; label: string }[]>([]);
  const [punchTypes, setPunchTypes] = useState<{ code: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<string | null>(null);
  const [policyTableData, setPolicyTableData] = useState<PolicyTableData[]>([]);
  const [showLogModal, setShowLogModal] = useState(false);
  const [policyLogs, setPolicyLogs] = useState<any[]>([]);
  const [formData, setFormData] = useState<PolicyData>(initialFormState);

  const tabs = [
    { id: "basic", label: "Basic", icon: Settings, proTip: "Define policy name, type, dates, and basic settings", color: "text-indigo-600" },
    { id: "generation", label: "Leave Generation", icon: CalendarDays, proTip: "Configure how and when leaves are generated", color: "text-cyan-500" },
    { id: "application", label: "Leave Allotment", icon: FileText, proTip: "Set rules for leave applications and approvals", color: "text-emerald-600" },
    { id: "restrictions", label: "Restrictions", icon: Ban, proTip: "Define restrictions and pattern rules", color: "text-rose-600" },
    { id: "carryforward", label: "Carry Forward", icon: ArrowRight, proTip: "Manage unused leave carry forward rules", color: "text-violet-500" },
    { id: "encashment", label: "Encashment", icon: CreditCard, proTip: "Configure leave encashment policies", color: "text-amber-500" },
    { id: "expiry", label: "Expiry", icon: Timer, proTip: "Set leave expiry and auto-lapse rules", color: "text-purple-500" },
  ];

  const proTips: Record<string, { title: string; tips: string[] }> = {
    basic: {
      title: "Basic Configuration",
      tips: [
        "Define a clear policy name for easy identification",
        "Select the appropriate leave type from the dropdown list",
        "Set effective dates to control when the policy becomes active",
        "Enable 'Next Calendar Leave' to allow advance leave requests",
      ],
    },
    generation: {
      title: "Leave Generation Rules",
      tips: [
        "Choose how often leaves are generated - Monthly, or Yearly",
        "Select the basis for leave generation from DOJ or DOC",
        "Configure the calculation basis - Attendance, Present Days, etc.",
        "Pick a generation rule: On Completion, Fixed Date, or Proportional",
      ],
    },
    application: {
      title: "Application Rules",
      tips: [
        "Set min/max leave days per application to control leave usage",
        "Configure notice period for advance leave requests",
        "Define backdated leave limits for retroactive requests",
        "Set future leave limits for advance planning",
      ],
    },
    restrictions: {
      title: "Restrictions",
      tips: [
        "Set minimum gap between two leave applications to prevent misuse",
        "Define maximum leave instances per year for better control",
        "Configure monthly leave limits to ensure balanced distribution",
        "Set pattern rules for holiday/weekend combinations",
      ],
    },
    carryforward: {
      title: "Carry Forward Rules",
      tips: [
        "Enable carry forward to allow unused leave balance rollover",
        "Choose between carry forward, lapse, or encash for the month-end balance",
        "Set the processing timing: current month end (closing moves to next month's opening) or a specific date of the next month",
        "Set maximum carry forward limits to manage liabilities",
        "Define year-end action (continue, lapse, or encash) and its processing date",
      ],
    },
    encashment: {
      title: "Encashment Rules",
      tips: [
        "Enable encashment to convert unused leaves to monetary value",
        "Set minimum balance requirements before encashment",
        "Define maximum encashment limits per employee",
        "Choose encashment frequency options",
      ],
    },
    expiry: {
      title: "Expiry Rules",
      tips: [
        "Enable expiry to auto-lapse unused leaves after a period",
        "Set expiry frequency and limits",
        "Choose auto-lapse process - Lapse, Encash, or Carry Forward",
        "Helps in managing leave liabilities effectively",
      ],
    },
  };

  const empTypeOptions = [
    { value: "1", label: "Regular" },
    { value: "2", label: "Casual" },
    { value: "3", label: "Apprentice" },
  ];

  useEffect(() => {
    if (user?.Comp_Code) {
      fetchLeaveTypes();
      fetchLocations();
      fetchPunchTypes();
      fetchPolicies();
    }
  }, [user?.Comp_Code]);

  const fetchPolicies = async () => {
    if (!user?.Comp_Code) return;
    setLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/getLeavePolicies`,
        {},
        { headers: { compcode: user.Comp_Code, name: user.name } }
      );
      if (response.data.success) {
        setPolicyTableData(response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching policies:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaveTypes = async () => {
    if (!user?.Comp_Code) return;
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/admin/getLeaveTypes`,
        { headers: { compcode: user.Comp_Code, name: user.name } }
      );
      const data = res.data.Result || [];
      setLeaveTypes(
        data.map((item: any) => ({
          Misc_Code: String(item.Misc_Code),
          MISC_NAME: item.MISC_NAME || item.Misc_Name,
          Misc_Abbr: item.Misc_Abbr,
          IS_PAID: item.IS_PAID || 0,
          DESCRIPTION: item.DESCRIPTION || "",
        }))
      );
    } catch (error) {
      console.error("Error fetching leave types:", error);
    }
  };

  const fetchLeaveValue = async (leaveCode: string) => {
    if (!leaveCode || !user?.Comp_Code) return;
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/getLeaveValue`,
        { leaveCode },
        { headers: { compcode: user.Comp_Code, name: user.name } }
      );
      if (res.data.success) {
        setFormData((prev) => ({
          ...prev,
          leaveValue: String(res.data.actualValue),
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLocations = async () => {
    if (!user?.Comp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/All`,
        { branch: user?.branch || "" },
        { headers: { compcode: user.Comp_Code, name: user.name } }
      );
      if (response.data && response.data.success) {
        let locationData = [];
        if (response.data.Location) {
          locationData = Array.isArray(response.data.Location)
            ? response.data.Location
            : [response.data.Location];
        }
        setLocations(locationData);
      } else {
        setLocations([]);
      }
    } catch (error) {
      console.error("Error fetching locations:", error);
      setLocations([]);
    }
  };

  const fetchPunchTypes = async () => {
    if (!user?.Comp_Code) return;
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/admin/getPunchTypes`,
        { headers: { compcode: user.Comp_Code, name: user.name } }
      );
      setPunchTypes(res.data?.data || []);
    } catch (error) {
      console.error("Error fetching punch types:", error);
      setPunchTypes([]);
    }
  };

  const fetchPolicyById = async (policyId: string) => {
    const result = await Swal.fire({
      icon: "info",
      title: "Edit Policy",
      text: "Are you sure you want to edit this policy?",
      confirmButtonText: "Yes, Edit",
      cancelButtonText: "Cancel",
      showCancelButton: true,
      confirmButtonColor: "#4338CA",
      cancelButtonColor: "#6B7280",
    });

    if (!result.isConfirmed) return;

    setView("form");
    setEditingPolicy(policyId);
    setExpandedTab("basic");
    setLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/getLeavePolicyById`,
        { policyId },
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );
      if (response.data.success) {
        const policy = response.data.data;
        const toBoolean = (value: any): boolean => {
          if (value === null || value === undefined) return false;
          if (typeof value === "boolean") return value;
          if (typeof value === "number") return value === 1;
          if (typeof value === "string") return value === "1" || value === "true";
          return false;
        };

        setFormData({
          policyName: policy.policyName || "",
          effectiveFrom: policy.effectiveFrom
            ? new Date(policy.effectiveFrom).toISOString().split("T")[0]
            : "",
          effectiveTo: policy.effectiveTo
            ? new Date(policy.effectiveTo).toISOString().split("T")[0]
            : "",
          description: policy.description || "",
          isActive: toBoolean(policy.isActive),
          leaveCode: policy.leaveCode ? String(policy.leaveCode) : "",
          leaveValue: policy.leaveValue != null ? String(policy.leaveValue) : "",
          empType: policy.empType ? String(policy.empType).split(",").filter(Boolean) : [],
          leaveCalendar: policy.leaveCalendar || "calendar",
          yearEndClose: policy.yearEndClose || "automatic",
          monthEndProcessTiming: policy.monthEndProcessTiming || "current_month_end",
          monthEndProcessDay: policy.monthEndProcessDay != null ? String(policy.monthEndProcessDay) : "",
          yearEndProcessTiming: policy.yearEndProcessTiming || "current_month_end",
          yearEndProcessDay: policy.yearEndProcessDay != null ? String(policy.yearEndProcessDay) : "",
          allowNextCalendarLeave: toBoolean(policy.allowNextCalendarLeave),
          location: policy.location ? String(policy.location).split(",").filter(Boolean) : [],
          leaveFromValue: policy.leaveFromValue || "",
          leaveFromPeriod: policy.leaveFromPeriod || "monthly",
          leaveFromOption: policy.leaveFromOption || "doj",
          leaveGeneratedCount: policy.leaveGeneratedCount || "",
          includePreviousPeriod: toBoolean(policy.includePreviousPeriod),
          noOfLeaveBasedOn: policy.noOfLeaveBasedOn || "attendance_present",
          basisType: policy.basisType || "oncompletion",
          proRataDays: policy.proRataDays || "",
          fixedDate: policy.fixedDate || "",
          punchTypeEnabled: toBoolean(policy.punchTypeEnabled),
          punchTypeCodes: policy.punchTypeCodes
            ? String(policy.punchTypeCodes).split(",").filter(Boolean)
            : [],
          punchTypeLeaveValue:
            policy.punchTypeLeaveValue != null ? String(policy.punchTypeLeaveValue) : "",
          skipJoiningMonth: toBoolean(policy.skipJoiningMonth),
          esiZeroOnly: toBoolean(policy.esiZeroOnly),
          allotFromValue: policy.leaveFromValueAlloted || "",
          allotFromPeriod: policy.leaveFromPeriodAlloted || "months",
          allotFromOption: policy.leaveFromOptionAlloted || "doj",
          leaveBalanceVisibility: policy.leaveBalanceVisibility || "before",
          minLeaveDays: policy.minLeaveDays || "",
          maxLeaveDays: policy.maxLeaveDays || "",
          advanceNoticeRequired: policy.advanceNoticeRequired || "0",
          backdatedLeaveAllowed: toBoolean(policy.backdatedLeaveAllowed),
          backdatedDays: policy.backdatedDays || "",
          futureLeaveAllowed: toBoolean(policy.futureLeaveAllowed),
          futureDays: policy.futureDays || "",
          proofOfLeave: policy.proofOfLeave || "not_required",
          minGapBetweenApplications: policy.minGapBetweenApplications || "",
          maxInstancesPerYear: policy.maxInstancesPerYear || "",
          maxLeavesPerMonth: policy.maxLeavesPerMonth || "",
          leavePatterns: {
            holidayLeaveHoliday: toBoolean(policy.holidayLeaveHoliday),
            leaveHolidayLeave: toBoolean(policy.leaveHolidayLeave),
            weekOffLeaveWeekOff: toBoolean(policy.weekOffLeaveWeekOff),
            leaveWeekOffLeave: toBoolean(policy.leaveWeekOffLeave),
            weekOffHolidayLeaveWeekOffHoliday: toBoolean(
              policy.weekOffHolidayLeaveWeekOffHoliday
            ),
            othLeaveLeaveOth: toBoolean(policy.othLeaveLeaveOth),
          },
          carryForwardAllowed: toBoolean(policy.carryForwardAllowed),
          carryForwardMaximum: policy.carryForwardMaximum || "",
          monthEndAction: policy.monthEndAction || policy.carryForwardLapse || "lapse",
          yearEndAction:
            policy.yearEndAction ||
            (policy.carryForwardLapse === "carry" ? "lapse" : "no_action"),
          encashmentAllowed: toBoolean(policy.encashmentAllowed),
          encashmentMinBalance: policy.encashmentMinBalance || "",
          encashmentMaxLimit: policy.encashmentMaxLimit || "",
          encashmentFormula: policy.encashmentFormula || "",
          encashmentFrequency: policy.encashmentFrequency || "yearly",
          expiryAllowed: toBoolean(policy.expiryAllowed),
          expiryFrequency: policy.expiryFrequency || "annually",
          expiryLimit: policy.expiryLimit || "",
          autoLapseProcess: policy.autoLapseProcess || "lapse",
        });
      }
    } catch (error) {
      console.error("Error fetching policy:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: "Failed to load policy details",
      });
    } finally {
      setLoading(false);
    }
  };

  const deletePolicy = async (policyId: string, policyName: string) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Are you sure?",
      text: `You are about to delete "${policyName}" policy`,
      confirmButtonText: "OK",
      cancelButtonText: "Cancel",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#6B7280",
    });

    if (!result.isConfirmed) return;

    setLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/deleteLeavePolicy`,
        { policyId },
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );

      if (response.data.success) {
        setPolicyTableData((prev) => prev.filter((p) => p.id !== policyId));
        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: `"${policyName}" has been deleted successfully.`,
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        throw new Error(response.data.message || "Failed to delete policy");
      }
    } catch (error: any) {
      console.error("Error deleting policy:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error?.response?.data?.message || "Failed to delete policy.",
      });
    } finally {
      setLoading(false);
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
        `${process.env.NEXT_PUBLIC_URL}/admin/getLeavePolicyHistory`,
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

  const saveLeavePolicy = async () => {
    const requiredFields = [
      { field: "policyName", label: "Policy Name" },
      { field: "leaveCode", label: "Leave Type" },
      { field: "effectiveFrom", label: "Start Date" },
      { field: "effectiveTo", label: "End Date" },
    ];

    for (const { field, label } of requiredFields) {
      if (!formData[field as keyof PolicyData]) {
        Swal.fire({
          icon: "warning",
          title: "Missing Field!",
          text: `${label} is required.`,
        });
        return;
      }
    }

    if (!formData.leaveValue) {
      Swal.fire({
        icon: "warning",
        title: "Leave Value Not Defined",
        text: "Please define Leave Value in Leave Master.",
      });
      return;
    }

    if (formData.location.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Missing Field!",
        text: "Please select at least one location.",
      });
      return;
    }

    if (formData.basisType === "fixeddate" && !formData.fixedDate) {
      Swal.fire({
        icon: "warning",
        title: "Missing Field!",
        text: "Please enter the Fixed Generation Date (1-31).",
      });
      return;
    }

    if (formData.punchTypeEnabled) {
      if (
        formData.punchTypeCodes.length === 0 ||
        !(parseFloat(formData.punchTypeLeaveValue) > 0)
      ) {
        Swal.fire({
          icon: "warning",
          title: "Missing Field!",
          text: "Punch Type rule: select at least one punch type and enter the leave value.",
        });
        return;
      }
    }

    if (formData.carryForwardAllowed) {
      const checkDay = (timing: string, day: string, label: string) => {
        if (timing !== "next_month") return true;
        const d = parseInt(day);
        if (!d || d < 1 || d > 31) {
          Swal.fire({
            icon: "warning",
            title: "Missing Field!",
            text: `${label}: Process Date must be between 1 and 31.`,
          });
          return false;
        }
        return true;
      };

      if (!checkDay(formData.monthEndProcessTiming, formData.monthEndProcessDay, "Month End"))
        return;
      if (
        formData.monthEndAction === "carry" &&
        formData.yearEndAction !== "no_action" &&
        !checkDay(formData.yearEndProcessTiming, formData.yearEndProcessDay, "Year End")
      )
        return;
    }

    setLoading(true);
    try {
      const cleanFixedDate = ["fixeddate", "ratio", "prorata"].includes(formData.basisType)
        ? formData.fixedDate
        : "";

      const payload = {
        formData: {
          ...formData,
          fixedDate: cleanFixedDate,
          UTD: editingPolicy || undefined,
        },
        policyId: editingPolicy || undefined,
      };

      const url = editingPolicy
        ? `${process.env.NEXT_PUBLIC_URL}/admin/updateLeavePolicy`
        : `${process.env.NEXT_PUBLIC_URL}/admin/saveLeavePolicy`;

      const response = await axios({
        method: "POST",
        url,
        data: payload,
        headers: { compcode: user?.Comp_Code, name: user?.name },
      });

      if (response.data.success) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: response.data.message,
          timer: 2000,
          showConfirmButton: false,
        }).then(() => {
          setView("list");
          setEditingPolicy(null);
          setFormData(initialFormState);
          fetchPolicies();
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: response.data.message || "Failed to save policy",
        });
      }
    } catch (error: any) {
      console.error("Error saving leave policy:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error?.response?.data?.message || "Something went wrong!",
      });
    } finally {
      setLoading(false);
    }
  };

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

  const getLeaveTypeName = (code: string) => {
    if (!code) return "Not selected";
    const leave = leaveTypes.find((l) => String(l.Misc_Code) === String(code));
    return leave ? leave.MISC_NAME : code;
  };

  const getEmpTypeNames = (codes: string[]) => {
    return codes
      .map((c) => empTypeOptions.find((e) => e.value === c)?.label || c)
      .join(", ");
  };

  const getPreviewData = () => ({
    "Basic Information": {
      "Policy Name": formData.policyName || "Not set",
      "Leave Type": getLeaveTypeName(formData.leaveCode),
      "Leave Value": formData.leaveValue === "0.5" ? "Half (0.5)" : "Full (1)",
      "Employee Type":
        formData.empType.length > 0 ? getEmpTypeNames(formData.empType) : "Not selected",
      "Start Date": formatDate(formData.effectiveFrom),
      "End Date": formatDate(formData.effectiveTo),
      "Leave Calendar":
        formData.leaveCalendar === "calendar"
          ? "Calendar Year (Jan-Dec)"
          : "Financial Year (Apr-Mar)",
      "Year End Close": formData.yearEndClose === "automatic" ? "Automatic" : "Manual",
      Location: formData.location.length > 0 ? formData.location.join(", ") : "Not selected",
      Description: formData.description || "No description provided",
      "Allow Next Calendar Leave": formData.allowNextCalendarLeave ? "Yes" : "No",
    },
    "Leave Generation": {
      "Value (Leaves per Period)": formData.leaveFromValue
        ? `${formData.leaveFromValue} leaves`
        : "Not set",
      Period: formData.leaveFromPeriod || "Not set",
      From:
        formData.leaveFromOption === "doj"
          ? "DOJ (Date of Joining)"
          : "DOC (Date of Confirmation)",
      "Days (Threshold)": formData.leaveGeneratedCount
        ? `${formData.leaveGeneratedCount} days`
        : "Not set",
      "Include Previous Period": formData.includePreviousPeriod ? "Yes" : "No",
      "Based On":
        formData.noOfLeaveBasedOn === "attendance_present"
          ? "Attendance - Present Days"
          : formData.noOfLeaveBasedOn === "attendance_paid"
          ? "Attendance - Paid Days"
          : formData.noOfLeaveBasedOn === "nonattendance"
          ? "Non-Attendance"
          : "Not set",
      "Generation Rule":
        formData.basisType === "oncompletion"
          ? "On completion of required days"
          : formData.basisType === "fixeddate"
          ? `Fixed date every month (Day ${formData.fixedDate || "-"})`
          : formData.basisType === "ratio"
          ? "Ratio (Days ÷ Required Days, min 1)"
          : formData.basisType === "compoff"
          ? "Comp-Off Based"
          : "Proportional (actual / required days)",
      "Required Days": formData.proRataDays || "Not applicable",
      "Fixed Generation Date":
        formData.basisType === "fixeddate" ? formData.fixedDate || "Not set" : "Not applicable",
      "Punch Type Rule": formData.punchTypeEnabled
        ? `${formData.punchTypeCodes
            .map((c) => punchTypes.find((p) => String(p.code) === c)?.name || c)
            .join(", ")} → ${formData.punchTypeLeaveValue || "-"} leave(s)`
        : "Not applicable",
    },
    "Carry Forward": {
      "Carry Forward Allowed": formData.carryForwardAllowed ? "Yes" : "No",
      "Month End Action": formData.monthEndAction,
      "Month End Timing":
        formData.monthEndProcessTiming === "next_month"
          ? `Next month, day ${formData.monthEndProcessDay || "-"}`
          : "Current month end",
      "Year End Action": formData.yearEndAction,
      "Year End Timing":
        formData.yearEndAction === "no_action"
          ? "Not applicable"
          : formData.yearEndProcessTiming === "next_month"
          ? `Next month, day ${formData.yearEndProcessDay || "-"}`
          : "Year end date",
    },
  });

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

  const tabRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const openTabAndScroll = (tabId: string) => {
    setExpandedTab((prev) => (prev === tabId ? null : tabId));
    setTimeout(() => {
      tabRefs.current[tabId]?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);
  };

  const missingRequiredFields = useMemo(() => {
    const missing: { label: string; tab: string }[] = [];
    if (!formData.policyName.trim()) missing.push({ label: "Policy Name", tab: "basic" });
    if (!formData.leaveCode) missing.push({ label: "Leave Type", tab: "basic" });
    if (!formData.effectiveFrom) missing.push({ label: "Start Date", tab: "basic" });
    if (!formData.effectiveTo) missing.push({ label: "End Date", tab: "basic" });
    if (formData.location.length === 0) missing.push({ label: "Location", tab: "basic" });
    return missing;
  }, [formData.policyName, formData.leaveCode, formData.effectiveFrom, formData.effectiveTo, formData.location]);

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
        Header: "Leave Type",
        accessor: "leaveType",
        Cell: ({ value }: any) => (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-md font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
            {value}
          </span>
        ),
      },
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
          const config: Record<string, { color: string; icon: any }> = {
            active: {
              color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
              icon: CheckCircle,
            },
            inactive: {
              color: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
              icon: XCircle,
            },
            draft: {
              color: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
              icon: AlertCircle,
            },
          };
          const current = config[value] || config.draft;
          const Icon = current.icon;
          return (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-md font-semibold ${current.color}`}
            >
              <Icon className="w-3 h-3" />
              {value ? value.charAt(0).toUpperCase() + value.slice(1) : "Draft"}
            </span>
          );
        },
      },
      {
        Header: "Actions",
        accessor: "id",
        Cell: ({ row }: any) => (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchPolicyById(row.original.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-md font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 rounded-md transition-colors"
              title="Edit Policy"
            >
              <Edit className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => deletePolicy(row.original.id, row.original.policyName)}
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

  const renderToggle = (value: boolean, onChange: () => void) => (
    <Switch checked={value} onChange={onChange} />
  );

  const renderTimingPicker = (cfg: {
    title: string;
    desc: string;
    timingKey: "monthEndProcessTiming" | "yearEndProcessTiming";
    dayKey: "monthEndProcessDay" | "yearEndProcessDay";
    currentLabel: string;
    currentDesc: string;
    nextLabel: string;
    nextDesc: string;
  }) => {
    const timing = formData[cfg.timingKey];
    const options = [
      { value: "current_month_end", label: cfg.currentLabel, desc: cfg.currentDesc },
      { value: "next_month", label: cfg.nextLabel, desc: cfg.nextDesc },
    ];

    return (
      <div className="mt-6 p-5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl">
        <label className="block text-sm font-bold text-slate-800 dark:text-white mb-1 uppercase">
          {cfg.title}
        </label>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{cfg.desc}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {options.map((opt) => (
            <label
              key={opt.value}
              className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                timing === opt.value
                  ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                  : "border-slate-200 dark:border-slate-700"
              }`}
            >
              <input
                type="radio"
                name={cfg.timingKey}
                value={opt.value}
                checked={timing === opt.value}
                onChange={() =>
                  setFormData({
                    ...formData,
                    [cfg.timingKey]: opt.value as any,
                    [cfg.dayKey]:
                      opt.value === "next_month" ? formData[cfg.dayKey] || "1" : "",
                  })
                }
                className="w-4 h-4 cursor-pointer accent-indigo-600"
              />
              <div>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {opt.label}
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{opt.desc}</p>
              </div>
            </label>
          ))}
        </div>

        {timing === "next_month" && (
          <div className="mt-5 max-w-xs">
            <Einput
              type="number"
              title="Process Date (Day of Month)"
              redlabel="*"
              name={cfg.dayKey}
              value={formData[cfg.dayKey]}
              handleInputChange={(_n: string, v: string) =>
                setFormData({ ...formData, [cfg.dayKey]: v })
              }
              placeholder="e.g., 5"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              The action will be processed on this day of the next month.
            </p>
          </div>
        )}
      </div>
    );
  };

  const inputClass =
    "w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all";

  const renderTabContent = () => {
    switch (expandedTab) {
      case "basic":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Einput
                title="Policy Name"
                type="text"
                name="policyName"
                value={formData.policyName}
                handleInputChange={(name: string, value: string) =>
                  setFormData({ ...formData, [name]: value })
                }
                placeholder="e.g., Standard Leave Policy"
                redlabel="*"
              />
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Enter policy description"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Einput
                title="Start Date"
                type="date"
                name="effectiveFrom"
                value={formData.effectiveFrom}
                handleInputChange={(name: string, value: string) =>
                  setFormData({ ...formData, [name]: value })
                }
                redlabel="*"
              />
              <Einput
                title="End Date"
                type="date"
                name="effectiveTo"
                value={formData.effectiveTo}
                handleInputChange={(name: string, value: string) =>
                  setFormData({ ...formData, [name]: value })
                }
                redlabel="*"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Eselect
                title="Leave Type"
                redlabel="*"
                name="leaveCode"
                option={leaveTypes.map((l) => ({
                  value: String(l.Misc_Code),
                  label: l.MISC_NAME,
                }))}
                initialValue={formData.leaveCode}
                handleInputChange={(_name: string, value: string) => {
                  setFormData({ ...formData, leaveCode: value, leaveValue: "" });
                  fetchLeaveValue(value);
                }}
              />
              <Einput
                title="Leave Value"
                type="text"
                name="leaveValueDisplay"
                value={
                  formData.leaveValue === "1"
                    ? "Full"
                    : formData.leaveValue === "0.5"
                    ? "Half"
                    : ""
                }
                handleInputChange={() => {}}
                readOnly
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2 uppercase">
                Employee Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {empTypeOptions.map((et) => (
                  <label
                    key={et.value}
                    className={`flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-lg cursor-pointer hover:border-indigo-500 transition-all ${
                      formData.empType.includes(et.value)
                        ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.empType.includes(et.value)}
                      onChange={() => {
                        const updated = formData.empType.includes(et.value)
                          ? formData.empType.filter((v) => v !== et.value)
                          : [...formData.empType, et.value];
                        setFormData({ ...formData, empType: updated });
                      }}
                      className="w-4 h-4 accent-indigo-600 cursor-pointer"
                    />
                    <span className="text-sm font-semibold text-slate-800 dark:text-white">
                      {et.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Eselect
                title="Leave Calendar"
                name="leaveCalendar"
                option={[
                  { value: "calendar", label: "Calendar Year (Jan-Dec)" },
                  { value: "financial", label: "Financial Year (Apr-Mar)" },
                ]}
                initialValue={formData.leaveCalendar}
                handleInputChange={(_n: string, value: string) =>
                  setFormData({ ...formData, leaveCalendar: value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2 uppercase">
                Location <span className="text-red-500">*</span>
              </label>
              <div className="mb-2">
                <button
                  type="button"
                  onClick={() => {
                    const allLocationValues = locations.map((loc) => loc.value);
                    const allSelected =
                      allLocationValues.length > 0 &&
                      allLocationValues.every((val) => formData.location.includes(val));
                    setFormData({
                      ...formData,
                      location: allSelected ? [] : allLocationValues,
                    });
                  }}
                  className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors flex items-center gap-1"
                >
                  {locations.length > 0 &&
                  locations.every((val) => formData.location.includes(val.value)) ? (
                    <>
                      <Check className="w-4 h-4" />
                      Deselect All
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Select All ({locations.length})
                    </>
                  )}
                </button>
              </div>

              <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-2 max-h-48 overflow-y-auto">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {locations.map((loc) => (
                    <label
                      key={loc.value}
                      className={`flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-lg cursor-pointer hover:border-indigo-500 transition-all ${
                        formData.location.includes(loc.value)
                          ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                          : "border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.location.includes(loc.value)}
                        onChange={() => {
                          const exists = formData.location.includes(loc.value);
                          setFormData({
                            ...formData,
                            location: exists
                              ? formData.location.filter((v) => v !== loc.value)
                              : [...formData.location, loc.value],
                          });
                        }}
                        className="w-4 h-4 accent-indigo-600 cursor-pointer flex-shrink-0"
                      />
                      <span className="text-sm font-medium text-slate-800 dark:text-white truncate">
                        {loc.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2 uppercase">
                Year End Close
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {["automatic", "manual"].map((val) => (
                  <label
                    key={val}
                    className={`flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-lg cursor-pointer hover:border-indigo-500 transition-all ${
                      formData.yearEndClose === val
                        ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="yearEndClose"
                      value={val}
                      checked={formData.yearEndClose === val}
                      onChange={(e) =>
                        setFormData({ ...formData, yearEndClose: e.target.value })
                      }
                      className="w-4 h-4 accent-indigo-600"
                    />
                    <span className="text-sm font-semibold text-slate-800 dark:text-white capitalize">
                      {val}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/40 border border-indigo-200 dark:border-indigo-800 rounded-xl">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Allow Next Calendar Leave Request
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Enable to allow employees to request future leaves
                </p>
              </div>
              {renderToggle(formData.allowNextCalendarLeave, () =>
                setFormData({
                  ...formData,
                  allowNextCalendarLeave: !formData.allowNextCalendarLeave,
                })
              )}
            </div>
          </div>
        );

      case "generation":
        return (
          <div className="space-y-6">
            <div className="border border-slate-200 dark:border-slate-700 p-6 rounded-xl">
              <p className="text-sm font-bold text-slate-800 dark:text-white mb-5 uppercase tracking-wider">
                Leaves will be Generated On:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <Einput
                    title="Value"
                    type="text"
                    name="leaveFromValue"
                    value={formData.leaveFromValue}
                    handleInputChange={(n: string, v: string) =>
                      setFormData({ ...formData, [n]: v })
                    }
                    placeholder="e.g., 2"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Number of leaves to generate per period
                  </p>
                </div>
                <Eselect
                  title="Period"
                  name="leaveFromPeriod"
                  option={[
                    { value: "monthly", label: "Monthly" },
                    { value: "yearly", label: "Yearly" },
                  ]}
                  initialValue={formData.leaveFromPeriod}
                  handleInputChange={(_n: string, v: string) =>
                    setFormData({ ...formData, leaveFromPeriod: v })
                  }
                />
                <Eselect
                  title="From"
                  name="leaveFromOption"
                  option={[
                    { value: "doj", label: "DOJ (Date of Joining)" },
                    { value: "doc", label: "DOC (Date of Confirmation)" },
                  ]}
                  initialValue={formData.leaveFromOption}
                  handleInputChange={(_n: string, v: string) =>
                    setFormData({ ...formData, leaveFromOption: v })
                  }
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5 pt-5 border-t border-slate-200 dark:border-slate-700">
                <div>
                  <Einput
                    title="Days"
                    type="number"
                    name="leaveGeneratedCount"
                    value={formData.leaveGeneratedCount}
                    handleInputChange={(n: string, v: string) =>
                      setFormData({ ...formData, [n]: v })
                    }
                    placeholder="e.g., 60"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Leave will be generated after this many days
                  </p>
                </div>

                <div className="flex items-center">
                  <label className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl w-full cursor-pointer hover:border-indigo-400 transition-all">
                    <input
                      type="checkbox"
                      checked={formData.includePreviousPeriod}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          includePreviousPeriod: e.target.checked,
                        })
                      }
                      className="w-5 h-5 accent-indigo-600 cursor-pointer"
                    />
                    <div>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        Include Previous Period Leaves
                      </span>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Auto-calculate leaves for previous periods
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-3 uppercase tracking-wider">
                No of leave Generated is based on
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { value: "attendance_present", label: "Attendance - Present Days" },
                  { value: "attendance_paid", label: "Attendance - Paid Days" },
                  { value: "nonattendance", label: "Non-Attendance" },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-lg cursor-pointer hover:border-indigo-500 transition-all ${
                      formData.noOfLeaveBasedOn === option.value
                        ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="noOfLeaveBasedOn"
                      value={option.value}
                      checked={formData.noOfLeaveBasedOn === option.value}
                      onChange={(e) =>
                        setFormData({ ...formData, noOfLeaveBasedOn: e.target.value })
                      }
                      className="w-4 h-4 accent-indigo-600"
                    />
                    <span className="text-sm font-semibold text-slate-800 dark:text-white">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 p-6 rounded-xl">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-3 uppercase tracking-wider">
                Generation Rule
              </label>
              <div className="grid grid-cols-1 gap-3">
                {[
                  {
                    value: "oncompletion",
                    title: "On Completion of Required Days",
                    desc: "Leave generates the same day the employee completes the required Present/Paid days.",
                  },
                  {
                    value: "fixeddate",
                    title: "Fixed Date Every Month",
                    desc: "Leave generates automatically on the selected fixed date every month.",
                  },
                  {
                    value: "prorata",
                    title: "Proportional (Pro-rata)",
                    desc: "At month-end, generates leave proportionally against the required days.",
                  },
                  {
                    value: "ratio",
                    title: "Ratio (Days ÷ Required Days)",
                    desc: "Leave = Paid/Present Days ÷ Required Days. If less than 1, no leave is generated.",
                  },
                  {
                    value: "compoff",
                    title: "Comp-Off Based (Comp-Off ÷ Divisor)",
                    desc: "Leave = (Comp-Off + Half Comp-Off of the month) ÷ Number of Days.",
                  },
                ].map((rule) => (
                  <label
                    key={rule.value}
                    className={`flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-xl cursor-pointer hover:border-indigo-500 transition-all ${
                      formData.basisType === rule.value
                        ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="basisType"
                      value={rule.value}
                      checked={formData.basisType === rule.value}
                      onChange={(e) =>
                        setFormData({ ...formData, basisType: e.target.value })
                      }
                      className="w-4 h-4 accent-indigo-600 mt-1"
                    />
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white block">
                        {rule.title}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 text-xs">
                        {rule.desc}
                      </span>
                    </div>
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                {formData.basisType !== "fixeddate" && (
                  <Einput
                    title={`Number of Days (${
                      formData.noOfLeaveBasedOn === "attendance_paid"
                        ? "Paid Days"
                        : formData.noOfLeaveBasedOn === "attendance_present"
                        ? "Present Days"
                        : "Non-Attendance Days"
                    })`}
                    type="number"
                    name="proRataDays"
                    value={formData.proRataDays}
                    handleInputChange={(n: string, v: string) =>
                      setFormData({ ...formData, [n]: v })
                    }
                    placeholder="e.g., 20"
                  />
                )}

                {formData.basisType === "fixeddate" && (
                  <Einput
                    title="Fixed Generation Date (Day of Month)"
                    type="number"
                    name="fixedDate"
                    value={formData.fixedDate}
                    handleInputChange={(n: string, v: string) =>
                      setFormData({ ...formData, [n]: v })
                    }
                    placeholder="e.g., 26"
                  />
                )}

                {(formData.basisType === "ratio" || formData.basisType === "prorata") && (
                  <Einput
                    title="Generate On (Day of Next Month) - Optional"
                    type="number"
                    name="fixedDate"
                    value={formData.fixedDate}
                    handleInputChange={(n: string, v: string) =>
                      setFormData({ ...formData, [n]: v })
                    }
                    placeholder="e.g., 5 (blank = month end)"
                  />
                )}
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 p-6 rounded-xl space-y-4">
              <label className="flex items-center gap-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.skipJoiningMonth}
                  onChange={(e) =>
                    setFormData({ ...formData, skipJoiningMonth: e.target.checked })
                  }
                  className="w-5 h-5 accent-indigo-600 cursor-pointer"
                />
                <div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Skip Joining Month
                  </span>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Leave will not be generated for the month in which the employee joined.
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.esiZeroOnly}
                  onChange={(e) =>
                    setFormData({ ...formData, esiZeroOnly: e.target.checked })
                  }
                  className="w-5 h-5 accent-indigo-600 cursor-pointer"
                />
                <div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    ESI Zero Only
                  </span>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Leave will be generated only for employees whose ESINO is 0 or empty (NULL).
                  </p>
                </div>
              </label>
            </div>

            <div className="border border-slate-200 dark:border-slate-700 p-6 rounded-xl">
              <label className="flex items-center gap-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.punchTypeEnabled}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      punchTypeEnabled: e.target.checked,
                      punchTypeCodes: e.target.checked ? formData.punchTypeCodes : [],
                      punchTypeLeaveValue: e.target.checked
                        ? formData.punchTypeLeaveValue
                        : "",
                    })
                  }
                  className="w-5 h-5 accent-indigo-600 cursor-pointer"
                />
                <div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Punch Type based leave
                  </span>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Employees with the selected punch types get this leave value instead of the normal value
                  </p>
                </div>
              </label>

              {formData.punchTypeEnabled && (
                <div className="mt-5 space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-3 uppercase">
                      Punch Type <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {punchTypes.length === 0 && (
                        <p className="text-sm text-slate-500">No punch types found</p>
                      )}
                      {punchTypes.map((p) => {
                        const code = String(p.code);
                        const checked = formData.punchTypeCodes.includes(code);
                        return (
                          <label
                            key={code}
                            className={`flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-lg cursor-pointer hover:border-indigo-500 transition-all ${
                              checked
                                ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                                : "border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setFormData({
                                  ...formData,
                                  punchTypeCodes: checked
                                    ? formData.punchTypeCodes.filter((v) => v !== code)
                                    : [...formData.punchTypeCodes, code],
                                })
                              }
                              className="w-4 h-4 accent-indigo-600 cursor-pointer"
                            />
                            <span className="text-sm font-semibold text-slate-800 dark:text-white">
                              {p.name}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="max-w-xs">
                    <Einput
                      title="Leave for these employees"
                      redlabel="*"
                      type="number"
                      name="punchTypeLeaveValue"
                      value={formData.punchTypeLeaveValue}
                      handleInputChange={(n: string, v: string) =>
                        setFormData({ ...formData, [n]: v })
                      }
                      placeholder="e.g., 3"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "application":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Einput
                title="Min Leave Days"
                type="number"
                name="minLeaveDays"
                value={formData.minLeaveDays}
                handleInputChange={(n: string, v: string) =>
                  setFormData({ ...formData, [n]: v })
                }
              />
              <Einput
                title="Max Leave Days"
                type="number"
                name="maxLeaveDays"
                value={formData.maxLeaveDays}
                handleInputChange={(n: string, v: string) =>
                  setFormData({ ...formData, [n]: v })
                }
              />
              <Einput
                title="Advance Notice Required (Days)"
                type="number"
                name="advanceNoticeRequired"
                value={formData.advanceNoticeRequired}
                handleInputChange={(n: string, v: string) =>
                  setFormData({ ...formData, [n]: v })
                }
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Eselect
                title="Proof of Leave"
                name="proofOfLeave"
                option={[
                  { value: "not_required", label: "Not Required" },
                  { value: "optional", label: "Optional" },
                  { value: "mandatory", label: "Mandatory" },
                ]}
                initialValue={formData.proofOfLeave}
                handleInputChange={(_n: string, v: string) =>
                  setFormData({ ...formData, proofOfLeave: v })
                }
              />
              <Eselect
                title="Balance Visibility"
                name="leaveBalanceVisibility"
                option={[
                  { value: "before", label: "Before applying" },
                  { value: "after", label: "After applying" },
                ]}
                initialValue={formData.leaveBalanceVisibility}
                handleInputChange={(_n: string, v: string) =>
                  setFormData({ ...formData, leaveBalanceVisibility: v })
                }
              />
            </div>

            <div className="space-y-4 p-6 border border-slate-200 dark:border-slate-700 rounded-xl">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase">
                Leave Application Conditions
              </h4>

              <div className="flex flex-col md:flex-row md:items-center gap-4 p-4 bg-rose-50/50 dark:bg-rose-900/10 border border-rose-200 dark:border-rose-800 rounded-xl">
                <label className="flex items-center gap-4 cursor-pointer flex-1">
                  <input
                    type="checkbox"
                    checked={formData.backdatedLeaveAllowed}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        backdatedLeaveAllowed: e.target.checked,
                      })
                    }
                    className="w-5 h-5 cursor-pointer accent-rose-600"
                  />
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Backdated Leave Allowed
                  </span>
                </label>
                {formData.backdatedLeaveAllowed && (
                  <div className="w-full md:w-40">
                    <Einput
                      title="Days"
                      type="number"
                      name="backdatedDays"
                      value={formData.backdatedDays}
                      handleInputChange={(n: string, v: string) =>
                        setFormData({ ...formData, [n]: v })
                      }
                      placeholder="Days"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-col md:flex-row md:items-center gap-4 p-4 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                <label className="flex items-center gap-4 cursor-pointer flex-1">
                  <input
                    type="checkbox"
                    checked={formData.futureLeaveAllowed}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        futureLeaveAllowed: e.target.checked,
                      })
                    }
                    className="w-5 h-5 cursor-pointer accent-emerald-600"
                  />
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Future Leave Allowed
                  </span>
                </label>
                {formData.futureLeaveAllowed && (
                  <div className="w-full md:w-40">
                    <Einput
                      title="Days"
                      type="number"
                      name="futureDays"
                      value={formData.futureDays}
                      handleInputChange={(n: string, v: string) =>
                        setFormData({ ...formData, [n]: v })
                      }
                      placeholder="Days"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case "restrictions":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Einput
                title="Min Gap Between Apps (Days)"
                type="number"
                name="minGapBetweenApplications"
                value={formData.minGapBetweenApplications}
                handleInputChange={(n: string, v: string) =>
                  setFormData({ ...formData, [n]: v })
                }
              />
              <Einput
                title="Max Instances Per Year"
                type="number"
                name="maxInstancesPerYear"
                value={formData.maxInstancesPerYear}
                handleInputChange={(n: string, v: string) =>
                  setFormData({ ...formData, [n]: v })
                }
              />
              <Einput
                title="Max Leaves Per Month"
                type="number"
                name="maxLeavesPerMonth"
                value={formData.maxLeavesPerMonth}
                handleInputChange={(n: string, v: string) =>
                  setFormData({ ...formData, [n]: v })
                }
              />
            </div>

            <div className="p-6 border border-slate-200 dark:border-slate-700 rounded-xl">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-5 uppercase">
                Leave Pattern Rules
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: "holidayLeaveHoliday", label: 'Consider "Holiday-Leave-Holiday" as Leave' },
                  { key: "leaveHolidayLeave", label: 'Consider "Leave-Holiday-Leave" as Leave' },
                  { key: "weekOffLeaveWeekOff", label: 'Consider "Week Off-Leave-Week Off" as Leave' },
                  { key: "leaveWeekOffLeave", label: 'Consider "Leave-Week Off-Leave" as Leave' },
                  {
                    key: "weekOffHolidayLeaveWeekOffHoliday",
                    label: 'Consider "Week Off/Holiday-Leave-Week Off/Holiday" as Leave',
                  },
                  { key: "othLeaveLeaveOth", label: 'Consider "OTH.LEAVE - LEAVE - OTH.LEAVE" as Leave' },
                ].map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:border-indigo-400 transition-all"
                  >
                    <input
                      type="checkbox"
                      checked={
                        formData.leavePatterns[key as keyof typeof formData.leavePatterns]
                      }
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          leavePatterns: {
                            ...formData.leavePatterns,
                            [key]: e.target.checked,
                          },
                        })
                      }
                      className="w-5 h-5 cursor-pointer accent-indigo-600"
                    />
                    <span className="text-sm font-semibold text-slate-800 dark:text-white">
                      {label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case "carryforward":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 border border-slate-200 dark:border-slate-700 rounded-xl">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Carry Forward Allowed
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Enable to manage unused leave balance after each leave period.
                </p>
              </div>
              {renderToggle(formData.carryForwardAllowed, () =>
                setFormData({
                  ...formData,
                  carryForwardAllowed: !formData.carryForwardAllowed,
                  monthEndAction: !formData.carryForwardAllowed ? "carry" : "lapse",
                  monthEndProcessTiming: "current_month_end",
                  monthEndProcessDay: "",
                  yearEndAction: !formData.carryForwardAllowed ? "lapse" : "no_action",
                  yearEndProcessTiming: "current_month_end",
                  yearEndProcessDay: "",
                })
              )}
            </div>

            {formData.carryForwardAllowed && (
              <div className="space-y-6 p-6 border border-slate-200 dark:border-slate-700 rounded-xl">
                <div>
                  <label className="block text-sm font-bold text-slate-800 dark:text-white mb-3 uppercase">
                    Month End Balance
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { value: "carry", label: "Carry Forward", desc: "Unused balance moves to next period" },
                      { value: "lapse", label: "Lapse", desc: "Unused balance becomes zero" },
                      { value: "encash", label: "Encash", desc: "Unused balance is paid out" },
                    ].map((opt) => (
                      <label
                        key={opt.value}
                        className={`flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-xl cursor-pointer hover:border-indigo-500 transition-all ${
                          formData.monthEndAction === opt.value
                            ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                            : "border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        <input
                          type="radio"
                          name="monthEndAction"
                          value={opt.value}
                          checked={formData.monthEndAction === opt.value}
                          onChange={() =>
                            setFormData({
                              ...formData,
                              monthEndAction: opt.value as PolicyData["monthEndAction"],
                              ...(opt.value !== "carry" && {
                                yearEndAction: "no_action" as const,
                                yearEndProcessTiming: "current_month_end" as const,
                                yearEndProcessDay: "",
                              }),
                            })
                          }
                          className="w-4 h-4 cursor-pointer accent-indigo-600"
                        />
                        <div>
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {opt.label}
                          </span>
                          <p className="text-xs text-slate-500 mt-1">{opt.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>

                  {renderTimingPicker({
                    title: "When should the month-end action be applied?",
                    desc: "Select when the carry forward / lapse / encash action will be executed.",
                    timingKey: "monthEndProcessTiming",
                    dayKey: "monthEndProcessDay",
                    currentLabel: "Current Month End",
                    currentDesc:
                      formData.monthEndAction === "carry"
                        ? "Current month's closing balance moves to next month's opening balance."
                        : "Applied on the last day of the current month.",
                    nextLabel: "Next Month (Specific Date)",
                    nextDesc: "Applied on the selected date of the next month.",
                  })}
                </div>

                {formData.monthEndAction === "carry" && (
                  <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
                    <Einput
                      title="Maximum Carry Forward (Days)"
                      type="number"
                      name="carryForwardMaximum"
                      value={formData.carryForwardMaximum}
                      handleInputChange={(n: string, v: string) =>
                        setFormData({ ...formData, [n]: v })
                      }
                      placeholder="e.g., 30"
                    />
                  </div>
                )}

                {formData.monthEndAction === "carry" && (
                  <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
                    <label className="block text-sm font-bold text-slate-800 dark:text-white mb-3 uppercase">
                      Financial Year End
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { value: "no_action", label: "Continue Balance", desc: "Balance continues into next financial year" },
                        { value: "lapse", label: "Lapse", desc: "Balance becomes zero at year end" },
                        { value: "encash", label: "Encash", desc: "Balance is encashed at year end" },
                      ].map((opt) => (
                        <label
                          key={opt.value}
                          className={`flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-xl cursor-pointer hover:border-indigo-500 transition-all ${
                            formData.yearEndAction === opt.value
                              ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                              : "border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          <input
                            type="radio"
                            name="yearEndAction"
                            value={opt.value}
                            checked={formData.yearEndAction === opt.value}
                            onChange={() =>
                              setFormData({
                                ...formData,
                                yearEndAction: opt.value as PolicyData["yearEndAction"],
                                ...(opt.value === "no_action" && {
                                  yearEndProcessTiming: "current_month_end" as const,
                                  yearEndProcessDay: "",
                                }),
                              })
                            }
                            className="w-4 h-4 cursor-pointer accent-indigo-600"
                          />
                          <div>
                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                              {opt.label}
                            </span>
                            <p className="text-xs text-slate-500 mt-1">{opt.desc}</p>
                          </div>
                        </label>
                      ))}
                    </div>

                    {formData.yearEndAction !== "no_action" &&
                      renderTimingPicker({
                        title: "When should the year-end action be applied?",
                        desc: "Select when the year-end action will be executed.",
                        timingKey: "yearEndProcessTiming",
                        dayKey: "yearEndProcessDay",
                        currentLabel: "Year End Date",
                        currentDesc:
                          "Applied on the last day of the year (31 Mar / 31 Dec, based on Leave Calendar).",
                        nextLabel: "Next Month (Specific Date)",
                        nextDesc: "Applied on the selected date of the month after year end.",
                      })}
                  </div>
                )}
              </div>
            )}
          </div>
        );

      case "encashment":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 border border-slate-200 dark:border-slate-700 rounded-xl">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Encashment Allowed
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Enable to allow employees to encash unused leaves
                </p>
              </div>
              {renderToggle(formData.encashmentAllowed, () =>
                setFormData({
                  ...formData,
                  encashmentAllowed: !formData.encashmentAllowed,
                })
              )}
            </div>

            {formData.encashmentAllowed && (
              <div className="space-y-6 p-6 border border-slate-200 dark:border-slate-700 rounded-xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Einput
                    title="Min Balance Required"
                    type="number"
                    name="encashmentMinBalance"
                    value={formData.encashmentMinBalance}
                    handleInputChange={(n: string, v: string) =>
                      setFormData({ ...formData, [n]: v })
                    }
                  />
                  <Einput
                    title="Max Encashment Limit"
                    type="number"
                    name="encashmentMaxLimit"
                    value={formData.encashmentMaxLimit}
                    handleInputChange={(n: string, v: string) =>
                      setFormData({ ...formData, [n]: v })
                    }
                  />
                </div>
                <Eselect
                  title="Encashment Frequency"
                  name="encashmentFrequency"
                  option={[
                    { value: "monthly", label: "Monthly" },
                    { value: "yearly", label: "Yearly" },
                    { value: "resignation", label: "At Resignation" },
                  ]}
                  initialValue={formData.encashmentFrequency}
                  handleInputChange={(_n: string, v: string) =>
                    setFormData({ ...formData, encashmentFrequency: v })
                  }
                />
              </div>
            )}
          </div>
        );

      case "expiry":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 border border-slate-200 dark:border-slate-700 rounded-xl">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Expiry Allowed
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Enable to auto-lapse unused leaves after a period
                </p>
              </div>
              {renderToggle(formData.expiryAllowed, () =>
                setFormData({ ...formData, expiryAllowed: !formData.expiryAllowed })
              )}
            </div>

            {formData.expiryAllowed && (
              <div className="space-y-6 p-6 border border-slate-200 dark:border-slate-700 rounded-xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Eselect
                    title="Expiry Frequency"
                    name="expiryFrequency"
                    option={[
                      { value: "monthly", label: "Monthly" },
                      { value: "annually", label: "Annually" },
                    ]}
                    initialValue={formData.expiryFrequency}
                    handleInputChange={(_n: string, v: string) =>
                      setFormData({ ...formData, expiryFrequency: v })
                    }
                  />
                  <Einput
                    title="Expiry Limit (Days)"
                    type="number"
                    name="expiryLimit"
                    value={formData.expiryLimit}
                    handleInputChange={(n: string, v: string) =>
                      setFormData({ ...formData, [n]: v })
                    }
                    placeholder="Days after which leave expires"
                  />
                </div>
                <Eselect
                  title="Auto Lapse Process"
                  name="autoLapseProcess"
                  option={[
                    { value: "lapse", label: "Lapse" },
                    { value: "encash", label: "Encash" },
                    { value: "carry", label: "Carry Forward" },
                  ]}
                  initialValue={formData.autoLapseProcess}
                  handleInputChange={(_n: string, v: string) =>
                    setFormData({ ...formData, autoLapseProcess: v })
                  }
                />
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

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Leave policies
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Create and manage leave policies — generation, limits, carry forward, encashment and expiry.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <AButton
              type="button"
              variant="primary"
              onClick={() => {
                setEditingPolicy(null);
                setFormData(initialFormState);
                setView("form");
                setExpandedTab("basic");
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

        {/* 3 KPI StatCards */}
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

        {/* Table Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {policyTableData.length} leave policies
            </span>
          </div>
          <ServiceTablePagination
            columns={columns}
            data={policyTableData}
            onRowDoubleClick={(row: any) => fetchPolicyById(row.id)}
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

      {/* Form Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            {editingPolicy ? "Edit Leave Policy" : "Create Leave Policy"}
          </h1>
          <p className="text-base text-slate-500 dark:text-slate-400 mt-1">
            Configure all policy settings in one comprehensive form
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
            onClick={saveLeavePolicy}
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
              setFormData(initialFormState);
            }}
          >
            Close
          </AButton>
        </div>
      </div>

      {/* Required Fields Banner */}
      {missingRequiredFields.length > 0 && (
        <div className="mb-5 rounded-xl  border border-yellow-300 dark:border-yellow-800/60 bg-yellow-100/70 dark:bg-yellow-900/20 px-4 py-3">
          <div className="flex items-center gap-2 text-lg font-semibold text-yellow-800 dark:text-yellow-300 mb-2">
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
                className="px-3 py-1 rounded-full text-md font-medium bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Accordion Tabs */}
      <div className="space-y-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isExpanded = expandedTab === tab.id;
          const isBasic = tab.id === "basic";
          const basicCompleted = 5 - missingRequiredFields.length;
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
                      className={`px-2.5 py-0.5 rounded-full text-md font-semibold whitespace-nowrap ${
                        basicCompleted === 5
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                      }`}
                    >
                      {basicCompleted} / 5
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-md font-semibold whitespace-nowrap bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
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

      {/* History Modal */}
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

      {/* Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col">
            <div className="px-6 py-4 flex justify-between items-center border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Policy Preview
                </h2>
                <p className="text-md text-slate-500">
                  Review all policy configuration details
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
              {Object.entries(getPreviewData()).map(([section, data]) => (
                <div key={section}>
                  <h3 className="text-md font-bold text-slate-900 dark:text-white uppercase mb-3 border-b border-slate-200 dark:border-slate-700 pb-2">
                    {section}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.entries(data).map(([label, value]) => (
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
