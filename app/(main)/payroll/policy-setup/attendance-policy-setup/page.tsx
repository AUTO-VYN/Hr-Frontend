"use client";
import React, { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import {
  Settings,
  FileText,
  Eye,
  Plus,
  Edit,
  Trash2,
  Check,
  X,
  CheckCircle,
  XCircle,
  Clock8,
  Award,
  AlertOctagon,
  CalendarDays,
  MapPin,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  AlertCircle,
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

type ShiftData = {
  Misc_Code: string;
  MISC_NAME: string;
  Misc_Add1: string;
  Misc_Add2: string;
};

type RegionData = {
  Misc_Code: string;
  MISC_NAME: string;
  Misc_Add1: string;
  Misc_Add2: string;
};

type StatusMasterData = {
  Desc: string;
  Early_Go: string;
  Late_Come: string;
  Allow_Days: string;
  Priority_Code: string;
  Region: string;
  PresentValue: number | string | null;
  AbsentValue: number | string | null;
  WEF: string;
  ABSENT: string | null;
};

type AttendancePolicyData = {
  policyName: string;
  effectiveFrom: string;
  effectiveTo: string;
  description: string;
  isActive: boolean;
  location: string[];
  employeeTypes: string[];
  shiftCode: string;
  shiftType: string;
  breakDuration: string;
  breakType: string;
  workingHours: string;
  weeklyWorkingDays: string[];
  overtimeAllowed: boolean;
  overtimeRate: string;
  maxOvertimePerDay: string;
  maxOvertimePerMonth: string;
  overtimeCompensatoryOff: boolean;
  compOffValidityDays: string;
  maxCompOffBalance: string;
  minimumHoursForCompOff: string;
  missingPunchAllowed: boolean;
  regularizationAllowed: boolean;
  regularizationPeriod: string;
  regularizationMaxDays: string;
  regularizationDocumentRequired: boolean;
  weeklyOffPattern: string;
  weeklyOffDays: string[];
  weeklyOffAlternative: boolean;
  weeklyOffCompensatory: boolean;
  enableSandwichPolicy: boolean;
  holidayList: string[];
  enableGeoFence: boolean;
  allowedRadius: string;
  latitude: string;
  longitude: string;
  allowMobilePunch: boolean;
  allowWebPunch: boolean;
  allowBiometricPunch: boolean;
  allowFaceRecognition: boolean;
  attendanceSourcePriority: string;
  statusRules: StatusMasterData[];
};

type PolicyTableData = {
  id: string;
  policyName: string;
  shiftType: string;
  startDate: string;
  endDate: string;
  status: "active" | "inactive" | "draft";
  assignedEmployees: number;
};

type HardcodedPolicy = {
  UTD: string;
  POLICY_NAME: string;
  POLICY_DESC: string;
  IS_ENABLED: boolean;
};

const createInitialFormData = (): AttendancePolicyData => ({
  policyName: "",
  effectiveFrom: "",
  effectiveTo: "",
  description: "",
  isActive: true,
  location: [],
  employeeTypes: [],
  shiftCode: "",
  shiftType: "",
  breakDuration: "",
  breakType: "",
  workingHours: "",
  weeklyWorkingDays: [],
  overtimeAllowed: true,
  overtimeRate: "",
  maxOvertimePerDay: "",
  maxOvertimePerMonth: "",
  overtimeCompensatoryOff: true,
  compOffValidityDays: "",
  maxCompOffBalance: "",
  minimumHoursForCompOff: "",
  missingPunchAllowed: true,
  regularizationAllowed: true,
  regularizationPeriod: "",
  regularizationMaxDays: "",
  regularizationDocumentRequired: true,
  weeklyOffPattern: "",
  weeklyOffDays: [],
  weeklyOffAlternative: true,
  weeklyOffCompensatory: true,
  enableSandwichPolicy: true,
  holidayList: [],
  enableGeoFence: false,
  allowedRadius: "",
  latitude: "",
  longitude: "",
  allowMobilePunch: true,
  allowWebPunch: true,
  allowBiometricPunch: true,
  allowFaceRecognition: false,
  attendanceSourcePriority: "",
  statusRules: [
    {
      Desc: "P",
      Early_Go: "",
      Late_Come: "",
      Allow_Days: "",
      Priority_Code: "",
      Region: "",
      PresentValue: 1.0,
      AbsentValue: 0.0,
      WEF: new Date().toISOString().split("T")[0],
      ABSENT: null,
    },
    {
      Desc: "HLF",
      Early_Go: "",
      Late_Come: "",
      Allow_Days: "",
      Priority_Code: "",
      Region: "",
      PresentValue: 0.5,
      AbsentValue: 0.5,
      WEF: new Date().toISOString().split("T")[0],
      ABSENT: null,
    },
  ],
});

export default function AttendancePolicySetup() {
  const user = useCurrentUser();
  const [view, setView] = useState<"list" | "form">("list");
  const [expandedTab, setExpandedTab] = useState<string | null>("basic");
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [shifts, setShifts] = useState<ShiftData[]>([]);
  const [regions, setRegions] = useState<RegionData[]>([]);
  const [locations, setLocations] = useState<{ value: string; label: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<string | null>(null);
  const [policyTableData, setPolicyTableData] = useState<PolicyTableData[]>([]);
  const [policyLogs, setPolicyLogs] = useState<any[]>([]);
  const [hardcodedPolicies, setHardcodedPolicies] = useState<HardcodedPolicy[]>([]);
  const [policyConflict, setPolicyConflict] = useState<{
    exists: boolean;
    message: string;
    conflictingLocations: string[];
    conflicts: any[];
  } | null>(null);
  const [checkingConflict, setCheckingConflict] = useState(false);
  const [formData, setFormData] = useState<AttendancePolicyData>(createInitialFormData);
  const tabRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const tabs = [
    { id: "basic", label: "Basic", icon: Settings, proTip: "Define policy name, dates, and basic settings", color: "text-indigo-600" },
    { id: "statusrules", label: "Status Rules", icon: FileText, proTip: "Configure attendance status rules with Early/Late values", color: "text-cyan-500" },
    { id: "hardcodedpolicies", label: "Predefined Rules", icon: FileText, proTip: "Enable/disable Predefined Rules", color: "text-amber-500" },
    { id: "shift", label: "Shift & Working Hours", icon: Clock8, proTip: "Configure shift, working hours and breaks", color: "text-amber-500" },
    { id: "overtime", label: "Overtime & Comp Off", icon: Award, proTip: "Set overtime rates and compensatory off rules", color: "text-emerald-600" },
    { id: "misspunch", label: "Missing Punch", icon: AlertOctagon, proTip: "Define missing punch and regularization rules", color: "text-pink-500" },
    { id: "weeklyoff", label: "Weekly Off & Holidays", icon: CalendarDays, proTip: "Configure weekly off, holidays and sandwich policy", color: "text-teal-500" },
    { id: "geofencing", label: "Geofencing & Devices", icon: MapPin, proTip: "Set GPS location and device restrictions", color: "text-purple-500" },
  ];

  const proTips: Record<string, { title: string; tips: string[] }> = {
    basic: {
      title: "Basic Configuration",
      tips: [
        "Choose a descriptive policy name",
        "Set effective dates for the policy",
        "Select applicable locations and employee types",
      ],
    },
    statusrules: {
      title: "Status Rules",
      tips: [
        "'P' (Present) and 'HLF' (Half Day) are mandatory",
        "Priority determines which rule applies first (Lower number = Higher priority)",
        "Early_Go and Late_Come are in minutes",
        "Allow_Days = Number of days allowed per month",
      ],
    },
    hardcodedpolicies: {
      title: "Predefined Rules",
      tips: [
        "Toggle ON/OFF to enable/disable each policy",
        "Each policy represents a specific attendance rule",
        "Enable only the policies that apply to your organization",
      ],
    },
    shift: {
      title: "Shift & Working Hours",
      tips: [
        "Select the appropriate shift from dropdown",
        "Set working hours and break duration",
        "Select weekly working days",
      ],
    },
    overtime: {
      title: "Overtime & Comp Off",
      tips: [
        "Configure comp off validity (e.g., 60 days)",
        "Set daily and monthly overtime limits",
      ],
    },
    misspunch: {
      title: "Missing Punch & Regularization",
      tips: [
        "Enable regularization to allow employees to correct attendance",
        "Define regularization period (e.g., 7 days)",
        "Require document submission for regularization",
      ],
    },
    weeklyoff: {
      title: "Weekly Off & Holidays",
      tips: [
        "Configure weekly off pattern (Fixed or Rotational)",
        "Select appropriate weekly off days",
        "Enable sandwich policy for absences around off days",
      ],
    },
    geofencing: {
      title: "Geofencing & Devices",
      tips: [
        "Enable GPS location tracking",
        "Configure allowed devices: Mobile, Web, Biometric, Face Recognition",
        "Set attendance source priority",
      ],
    },
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      fetchShifts();
      fetchLocations();
      fetchPolicies();
      fetchPredefinedPolicies();
    }
  }, [user?.Comp_Code]);

  const fetchPredefinedPolicies = async () => {
    if (!user?.Comp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/getPredefinedPolicies`,
        {},
        { headers: { compcode: user.Comp_Code, name: user.name } }
      );
      if (response.data.success) {
        setHardcodedPolicies(response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching predefined policies:", error);
    }
  };

  const fetchShifts = async () => {
    if (!user?.Comp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/getShifts`,
        {},
        { headers: { compcode: user.Comp_Code, name: user.name } }
      );
      if (response.data.success) {
        setShifts(response.data.data || []);
        setRegions(response.data.regions || []);
      }
    } catch (error) {
      console.error("Error fetching shifts:", error);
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

  const fetchPolicies = async () => {
    if (!user?.Comp_Code) return;
    setLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/getAttendancePolicies`,
        {},
        { headers: { compcode: user.Comp_Code, name: user.name } }
      );
      if (response.data.success) setPolicyTableData(response.data.data || []);
    } catch (error) {
      console.error("Error fetching policies:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view !== "form") {
      setPolicyConflict(null);
      return;
    }
    if (
      !formData.location ||
      formData.location.length === 0 ||
      !formData.employeeTypes ||
      formData.employeeTypes.length === 0
    ) {
      setPolicyConflict(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setCheckingConflict(true);
        const res = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/admin/checkPolicyExists`,
          {
            locations: formData.location,
            employeeTypes: formData.employeeTypes,
            policyId: editingPolicy || null,
          },
          { headers: { compcode: user?.Comp_Code, name: user?.name } }
        );
        if (res.data && res.data.success) {
          if (res.data.exists) {
            setPolicyConflict({
              exists: true,
              message: res.data.message,
              conflictingLocations: res.data.conflictingLocations || [],
              conflicts: res.data.conflicts || [],
            });
          } else {
            setPolicyConflict(null);
          }
        }
      } catch (err) {
        console.error("Failed to check policy conflict", err);
      } finally {
        setCheckingConflict(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [formData.location, formData.employeeTypes, editingPolicy, view, user?.Comp_Code]);

  const loadPolicyData = async (policyId: string) => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/getAttendancePolicyById`,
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

        let weeklyWorkingDays = policy.weeklyWorkingDays || [];
        if (typeof weeklyWorkingDays === "string")
          weeklyWorkingDays = weeklyWorkingDays.split(",").filter(Boolean);

        let weeklyOffDays = policy.weeklyOffDays || [];
        if (typeof weeklyOffDays === "string")
          weeklyOffDays = weeklyOffDays.split(",").filter(Boolean);

        let location = policy.location || [];
        if (typeof location === "string") location = location.split(",").filter(Boolean);

        let employeeTypes = policy.employeeTypes || [];
        if (typeof employeeTypes === "string")
          employeeTypes = employeeTypes.split(",").filter(Boolean);

        let holidayList = policy.holidayList || [];
        if (typeof holidayList === "string")
          holidayList = holidayList.split(",").filter(Boolean);

        let statusRules = policy.statusRules || [];
        if (typeof statusRules === "string") statusRules = JSON.parse(statusRules);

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
          location,
          employeeTypes,
          shiftCode: policy.shiftCode || "",
          shiftType: policy.shiftType || "",
          breakDuration: policy.breakDuration || "",
          breakType: policy.breakType || "",
          workingHours: policy.workingHours || "",
          weeklyWorkingDays,
          overtimeAllowed: toBoolean(policy.overtimeAllowed),
          overtimeRate: policy.overtimeRate || "",
          maxOvertimePerDay: policy.maxOvertimePerDay || "",
          maxOvertimePerMonth: policy.maxOvertimePerMonth || "",
          overtimeCompensatoryOff: toBoolean(policy.overtimeCompensatoryOff),
          compOffValidityDays: policy.compOffValidityDays || "",
          maxCompOffBalance: policy.maxCompOffBalance || "",
          minimumHoursForCompOff: policy.minimumHoursForCompOff || "",
          missingPunchAllowed: toBoolean(policy.missingPunchAllowed),
          regularizationAllowed: toBoolean(policy.regularizationAllowed),
          regularizationPeriod: policy.regularizationPeriod || "",
          regularizationMaxDays: policy.regularizationMaxDays || "",
          regularizationDocumentRequired: toBoolean(policy.regularizationDocumentRequired),
          weeklyOffPattern: policy.weeklyOffPattern || "",
          weeklyOffDays,
          weeklyOffAlternative: toBoolean(policy.weeklyOffAlternative),
          weeklyOffCompensatory: toBoolean(policy.weeklyOffCompensatory),
          enableSandwichPolicy: toBoolean(policy.enableSandwichPolicy),
          holidayList,
          enableGeoFence: toBoolean(policy.enableGeoFence),
          allowedRadius: policy.allowedRadius || "",
          latitude: policy.latitude || "",
          longitude: policy.longitude || "",
          allowMobilePunch: toBoolean(policy.allowMobilePunch),
          allowWebPunch: toBoolean(policy.allowWebPunch),
          allowBiometricPunch: toBoolean(policy.allowBiometricPunch),
          allowFaceRecognition: toBoolean(policy.allowFaceRecognition),
          attendanceSourcePriority: policy.attendanceSourcePriority || "",
          statusRules:
            statusRules && statusRules.length > 0
              ? statusRules
              : createInitialFormData().statusRules,
        });

        if (policy.predefinedRules && Array.isArray(policy.predefinedRules)) {
          const enabledNames = new Set(
            policy.predefinedRules.map((r: any) =>
              typeof r === "string" ? r : r.POLICY_NAME || r.UTD
            )
          );
          setHardcodedPolicies((prev) =>
            prev.map((p) => ({
              ...p,
              IS_ENABLED: enabledNames.has(p.POLICY_NAME) || enabledNames.has(p.UTD),
            }))
          );
        }

        return true;
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: response.data.message || "Failed to load policy details",
        });
        return false;
      }
    } catch (error) {
      console.error("Error fetching policy:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: "Failed to load policy details",
      });
      return false;
    }
  };

  const viewPolicy = async (policyId: string) => {
    setLoading(true);
    const success = await loadPolicyData(policyId);
    setLoading(false);
    if (success) setShowPreviewModal(true);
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
    await loadPolicyData(policyId);
    setLoading(false);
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
        `${process.env.NEXT_PUBLIC_URL}/admin/deleteAttendancePolicy`,
        { policyId },
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );
      if (response.data.success) {
        setPolicyTableData((prev) => prev.filter((p) => p.id !== policyId));
        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: `"${policyName}" has been deleted.`,
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        throw new Error(response.data.message || "Failed to delete policy");
      }
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error?.response?.data?.message || "Failed to delete policy.",
      });
    } finally {
      setLoading(false);
    }
  };

  const validateUniquePriority = () => {
    const priorityCodes = formData.statusRules
      .filter(
        (rule) =>
          rule.Priority_Code !== null &&
          rule.Priority_Code !== undefined &&
          String(rule.Priority_Code).trim() !== ""
      )
      .map((rule) => String(rule.Priority_Code));
    const uniquePriorities = new Set(priorityCodes);
    if (priorityCodes.length !== uniquePriorities.size) {
      Swal.fire({
        icon: "error",
        title: "Duplicate Priority!",
        text: "Each status rule must have a unique Priority Code.",
        confirmButtonColor: "#EF4444",
      });
      return false;
    }
    return true;
  };

  const saveAttendancePolicy = async () => {
    const requiredFields = [
      { field: "policyName", label: "Policy Name" },
      { field: "effectiveFrom", label: "Start Date" },
      { field: "effectiveTo", label: "End Date" },
      { field: "shiftCode", label: "Shift" },
    ];

    for (const { field, label } of requiredFields) {
      if (!formData[field as keyof AttendancePolicyData]) {
        Swal.fire({
          icon: "warning",
          title: "Missing Field!",
          text: `${label} is required.`,
        });
        return;
      }
    }

    if (formData.location.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Missing Field!",
        text: "Please select at least one location.",
      });
      return;
    }

    if (policyConflict?.exists) {
      Swal.fire({
        icon: "warning",
        title: "Policy Already Exists!",
        text: policyConflict.message,
      });
      return;
    }

    const hasP = formData.statusRules.some((r) => r.Desc === "P");
    const hasHLF = formData.statusRules.some((r) => r.Desc === "HLF");
    if (!hasP || !hasHLF) {
      Swal.fire({
        icon: "warning",
        title: "Missing Status Rules!",
        text: "P (Present) and HLF (Half Day) rules are required.",
      });
      return;
    }
    if (!validateUniquePriority()) return;

    setLoading(true);
    try {
      const selectedPolicies = hardcodedPolicies
        .filter((policy) => policy.IS_ENABLED)
        .map((policy) => ({
          UTD: policy.UTD,
          POLICY_NAME: policy.POLICY_NAME,
          POLICY_DESC: policy.POLICY_DESC,
          IS_ENABLED: policy.IS_ENABLED,
        }));

      const payload = {
        formData: {
          ...formData,
          predefinedRules: selectedPolicies,
          UTD: editingPolicy || undefined,
        },
        policyId: editingPolicy || undefined,
      };

      const url = editingPolicy
        ? `${process.env.NEXT_PUBLIC_URL}/admin/updateAttendancePolicy`
        : `${process.env.NEXT_PUBLIC_URL}/admin/saveAttendancePolicy`;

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
          setFormData(createInitialFormData());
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
      console.error("Error saving attendance policy:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error?.response?.data?.message || "Something went wrong!",
      });
    } finally {
      setLoading(false);
    }
  };

  const addStatusRule = () => {
    setFormData({
      ...formData,
      statusRules: [
        ...formData.statusRules,
        {
          Desc: "",
          Early_Go: "",
          Late_Come: "",
          Allow_Days: "",
          Priority_Code: "",
          Region: "",
          PresentValue: "",
          AbsentValue: "",
          WEF: new Date().toISOString().split("T")[0],
          ABSENT: null,
        },
      ],
    });
  };

  const removeStatusRule = (index: number) => {
    const rule = formData.statusRules[index];
    if (rule.Desc === "P" || rule.Desc === "HLF") {
      Swal.fire({
        icon: "warning",
        title: "Cannot Delete",
        text: "P (Present) and HLF (Half Day) rules are mandatory and cannot be deleted.",
      });
      return;
    }
    setFormData({
      ...formData,
      statusRules: formData.statusRules.filter((_, i) => i !== index),
    });
  };

  const updateStatusRule = (
    index: number,
    field: keyof StatusMasterData,
    value: any
  ) => {
    const newRules = [...formData.statusRules];
    newRules[index] = { ...newRules[index], [field]: value };
    setFormData({ ...formData, statusRules: newRules });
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

  const inputClass =
    "w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all";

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
    if (!formData.effectiveTo) missing.push({ label: "End Date", tab: "basic" });
    if (!formData.shiftCode) missing.push({ label: "Shift", tab: "basic" });
    if (formData.location.length === 0) missing.push({ label: "Location", tab: "basic" });
    return missing;
  }, [
    formData.policyName,
    formData.effectiveFrom,
    formData.effectiveTo,
    formData.shiftCode,
    formData.location,
  ]);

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
        Header: "Shift Type",
        accessor: "shiftType",
        Cell: ({ value }: any) => (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-lg font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
            {value || "-"}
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
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-lg font-semibold ${current.color}`}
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
              onClick={() => viewPolicy(row.original.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-lg font-medium text-sky-600 hover:text-sky-800 bg-sky-50 hover:bg-sky-100 dark:bg-sky-900/30 dark:text-sky-300 rounded-md transition-colors"
              title="View Policy"
            >
              <Eye className="w-4 h-4" />
              View
            </button>
            <button
              type="button"
              onClick={() => fetchPolicyById(row.original.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-lg font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 rounded-md transition-colors"
              title="Edit Policy"
            >
              <Edit className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => deletePolicy(row.original.id, row.original.policyName)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-lg font-medium text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 dark:bg-rose-900/30 dark:text-rose-300 rounded-md transition-colors"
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

  const getPreviewData = () => {
    const selectedShift = shifts.find((s) => s.Misc_Code === formData.shiftCode);
    const shiftDisplay = selectedShift
      ? `${selectedShift.MISC_NAME} (${selectedShift.Misc_Add1 || ""} - ${selectedShift.Misc_Add2 || ""})`
      : "Not selected";

    const statusRulesPreview: Record<string, string> = {};
    formData.statusRules.forEach((rule, index) => {
      statusRulesPreview[`Rule ${index + 1}`] =
        `${rule.Desc}: Early=${rule.Early_Go || "0"}m, Late=${rule.Late_Come || "0"}m, Present=${rule.PresentValue ?? "N/A"}, Absent=${rule.AbsentValue ?? "N/A"}, Priority=${rule.Priority_Code || "N/A"}`;
    });

    return {
      "Basic Information": {
        "Policy Name": formData.policyName || "Not set",
        "Start Date": formatDate(formData.effectiveFrom),
        "End Date": formatDate(formData.effectiveTo),
        Status: formData.isActive ? "Active" : "Inactive",
        Location:
          formData.location.length > 0 ? formData.location.join(", ") : "Not selected",
        "Employee Types":
          formData.employeeTypes.length > 0 ? formData.employeeTypes.join(", ") : "All",
        Description: formData.description || "No description provided",
      },
      "Status Rules": statusRulesPreview,
      "Shift & Working Hours": {
        Shift: shiftDisplay,
        "Shift Type": formData.shiftType || "Not set",
        "Working Hours": (formData.workingHours || "0") + " hours",
        "Weekly Working Days":
          formData.weeklyWorkingDays.length > 0
            ? formData.weeklyWorkingDays.join(", ")
            : "Not set",
      },
      "Overtime & Comp Off": {
        "Overtime Allowed": formData.overtimeAllowed ? "Yes" : "No",
        "Max Overtime Per Day": (formData.maxOvertimePerDay || "0") + " hours",
        "Max Overtime Per Month": (formData.maxOvertimePerMonth || "0") + " hours",
        "Comp Off Allowed": formData.overtimeCompensatoryOff ? "Yes" : "No",
        "Comp Off Validity": (formData.compOffValidityDays || "0") + " days",
      },
      "Missing Punch & Regularization": {
        "Missing Punch Allowed": formData.missingPunchAllowed ? "Yes" : "No",
        "Regularization Allowed": formData.regularizationAllowed ? "Yes" : "No",
        "Regularization Period": (formData.regularizationPeriod || "0") + " days",
        "Max Days to Regularize": formData.regularizationMaxDays || "0",
      },
      "Weekly Off & Holidays": {
        "Weekly Off Pattern": formData.weeklyOffPattern || "Not set",
        "Weekly Off Days":
          formData.weeklyOffDays.length > 0
            ? formData.weeklyOffDays.join(", ")
            : "Not set",
        "Sandwich Policy": formData.enableSandwichPolicy ? "Enabled" : "Disabled",
      },
      "Geofencing & Devices": {
        "Geo Fence": formData.enableGeoFence ? "Enabled" : "Disabled",
        "Mobile Punch": formData.allowMobilePunch ? "Allowed" : "Not Allowed",
        "Web Punch": formData.allowWebPunch ? "Allowed" : "Not Allowed",
        "Biometric Punch": formData.allowBiometricPunch ? "Allowed" : "Not Allowed",
        "Face Recognition": formData.allowFaceRecognition ? "Allowed" : "Not Allowed",
        "Source Priority": formData.attendanceSourcePriority || "Not set",
      },
    };
  };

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
                placeholder="e.g., Standard Attendance Policy"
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

            <Eselect
              title="Select Shift"
              redlabel="*"
              name="shiftCode"
              option={shifts.map((shift) => ({
                value: String(shift.Misc_Code),
                label: `${shift.MISC_NAME} (${shift.Misc_Add1 || ""} - ${shift.Misc_Add2 || ""})`,
              }))}
              initialValue={formData.shiftCode}
              handleInputChange={(_n: string, value: string) =>
                setFormData({ ...formData, shiftCode: value })
              }
            />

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
                      <Check className="w-4 h-4" /> Deselect All
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" /> Select All ({locations.length})
                    </>
                  )}
                </button>
              </div>
              <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-2 max-h-48 overflow-y-auto">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {locations.map((loc) => {
                    const isConflicting = policyConflict?.conflictingLocations?.includes(
                      loc.value
                    );
                    return (
                      <label
                        key={loc.value}
                        className={`flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-lg cursor-pointer hover:border-indigo-500 transition-all ${
                          formData.location.includes(loc.value)
                            ? isConflicting
                              ? "border-rose-500 bg-rose-50 dark:bg-rose-900/20"
                              : "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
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
                        {isConflicting && formData.location.includes(loc.value) && (
                          <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-bold uppercase ml-auto flex-shrink-0">
                            Exists
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2 uppercase">
                Employee Types
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {["regular", "casual", "apprentice"].map((type) => (
                  <label
                    key={type}
                    className={`flex items-center gap-2 p-2.5 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-lg cursor-pointer hover:border-indigo-500 transition-all ${
                      formData.employeeTypes.includes(type)
                        ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.employeeTypes.includes(type)}
                      onChange={() => {
                        const exists = formData.employeeTypes.includes(type);
                        setFormData({
                          ...formData,
                          employeeTypes: exists
                            ? formData.employeeTypes.filter((t) => t !== type)
                            : [...formData.employeeTypes, type],
                        });
                      }}
                      className="w-4 h-4 accent-indigo-600 cursor-pointer flex-shrink-0"
                    />
                    <span className="text-sm font-medium text-slate-800 dark:text-white capitalize">
                      {type}
                    </span>
                  </label>
                ))}
              </div>

              {policyConflict?.exists && (
                <div className="mt-4 p-4 bg-rose-50 dark:bg-rose-900/20 border-l-4 border-rose-500 rounded-r-xl flex items-start gap-3">
                  <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-bold uppercase text-sm text-rose-700 dark:text-rose-300">
                        Conflict Detected · Save Disabled
                      </span>
                      {policyConflict.conflicts?.[0]?.policyId && (
                        <button
                          type="button"
                          onClick={() =>
                            fetchPolicyById(String(policyConflict.conflicts[0].policyId))
                          }
                          className="text-xs bg-rose-600 hover:bg-rose-700 text-white font-semibold px-2.5 py-1 rounded transition-colors"
                        >
                          Edit Existing Policy
                        </button>
                      )}
                    </div>
                    <p className="text-sm font-medium text-slate-800 dark:text-white mt-1">
                      {policyConflict.message}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "statusrules":
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase">
                Status Rules
              </h3>
              <AButton type="button" variant="primary" onClick={addStatusRule}>
                <Plus className="w-4 h-4" /> Add Rule
              </AButton>
            </div>
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                    {[
                      "#",
                      "Desc",
                      "Early Go",
                      "Late Come",
                      "Allow Days",
                      "Present Value",
                      "Absent Value",
                      "Priority",
                      "Region",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-3 py-3 text-left text-xs font-bold text-slate-700 dark:text-slate-200 uppercase"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {formData.statusRules.map((rule, index) => (
                    <tr key={index}>
                      <td className="px-3 py-2 text-slate-500">{index + 1}</td>
                      <td className="px-3 py-2">
                        {(rule.Desc === "P" || rule.Desc === "HLF") &&
                        formData.statusRules.length <= 2 ? (
                          <span className="font-bold text-indigo-600">{rule.Desc}</span>
                        ) : (
                          <input
                            type="text"
                            value={rule.Desc || ""}
                            onChange={(e) =>
                              updateStatusRule(
                                index,
                                "Desc",
                                e.target.value.toUpperCase()
                              )
                            }
                            className={`${inputClass} !w-20`}
                            maxLength={5}
                          />
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={rule.Early_Go || ""}
                          onChange={(e) =>
                            updateStatusRule(index, "Early_Go", e.target.value)
                          }
                          className={`${inputClass} !w-20`}
                          min="0"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={rule.Late_Come || ""}
                          onChange={(e) =>
                            updateStatusRule(index, "Late_Come", e.target.value)
                          }
                          className={`${inputClass} !w-20`}
                          min="0"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={rule.Allow_Days || ""}
                          onChange={(e) =>
                            updateStatusRule(index, "Allow_Days", e.target.value)
                          }
                          className={`${inputClass} !w-20`}
                          min="0"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="1"
                          value={rule.PresentValue ?? ""}
                          onChange={(e) =>
                            updateStatusRule(
                              index,
                              "PresentValue",
                              e.target.value === "" ? null : e.target.value
                            )
                          }
                          className={`${inputClass} !w-24`}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="1"
                          value={rule.AbsentValue ?? ""}
                          onChange={(e) =>
                            updateStatusRule(
                              index,
                              "AbsentValue",
                              e.target.value === "" ? null : e.target.value
                            )
                          }
                          className={`${inputClass} !w-24`}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={rule.Priority_Code || ""}
                          onChange={(e) =>
                            updateStatusRule(index, "Priority_Code", e.target.value)
                          }
                          className={`${inputClass} !w-16`}
                          min="0"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={rule.Region || ""}
                          onChange={(e) =>
                            updateStatusRule(index, "Region", e.target.value)
                          }
                          className={`${inputClass} !w-28`}
                        >
                          <option value="">Select</option>
                          {regions.map((region) => (
                            <option key={region.Misc_Code} value={region.Misc_Code}>
                              {region.MISC_NAME}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        {rule.Desc !== "P" && rule.Desc !== "HLF" ? (
                          <button
                            type="button"
                            onClick={() => removeStatusRule(index)}
                            className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Required</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case "hardcodedpolicies":
        return (
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase">UTD</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase">
                    Policy Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase">
                    Description
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-bold uppercase">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {hardcodedPolicies.map((policy) => (
                  <tr
                    key={policy.UTD}
                    className={
                      policy.IS_ENABLED ? "bg-indigo-50/40 dark:bg-indigo-900/10" : ""
                    }
                  >
                    <td className="px-4 py-3 font-mono text-slate-500">{policy.UTD}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      {policy.POLICY_NAME}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {policy.POLICY_DESC}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Switch
                        checked={policy.IS_ENABLED}
                        onChange={() =>
                          setHardcodedPolicies((prev) =>
                            prev.map((p) =>
                              p.UTD === policy.UTD
                                ? { ...p, IS_ENABLED: !p.IS_ENABLED }
                                : p
                            )
                          )
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "shift":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Eselect
                title="Shift Type"
                name="shiftType"
                option={[
                  { value: "fixed", label: "Fixed Shift" },
                  { value: "flexible", label: "Flexible Shift" },
                  { value: "rotational", label: "Rotational Shift" },
                ]}
                initialValue={formData.shiftType}
                handleInputChange={(_n: string, v: string) =>
                  setFormData({ ...formData, shiftType: v })
                }
              />
              <Einput
                title="Working Hours"
                type="text"
                name="workingHours"
                value={formData.workingHours}
                handleInputChange={(name: string, value: string) =>
                  setFormData({ ...formData, [name]: value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-3 uppercase">
                Weekly Working Days
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {[
                  "monday",
                  "tuesday",
                  "wednesday",
                  "thursday",
                  "friday",
                  "saturday",
                  "sunday",
                ].map((day) => (
                  <label
                    key={day}
                    className={`flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-lg cursor-pointer hover:border-indigo-500 transition-all ${
                      formData.weeklyWorkingDays.includes(day)
                        ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.weeklyWorkingDays.includes(day)}
                      onChange={() => {
                        const exists = formData.weeklyWorkingDays.includes(day);
                        setFormData({
                          ...formData,
                          weeklyWorkingDays: exists
                            ? formData.weeklyWorkingDays.filter((d) => d !== day)
                            : [...formData.weeklyWorkingDays, day],
                        });
                      }}
                      className="w-4 h-4 accent-indigo-600 cursor-pointer"
                    />
                    <span className="text-sm font-semibold text-slate-800 dark:text-white capitalize">
                      {day}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case "overtime":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-5 border border-slate-200 dark:border-slate-700 rounded-xl">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Enable Overtime Rules
                </p>
                <p className="text-sm text-slate-500">
                  Apply overtime rules and compensation
                </p>
              </div>
              <Switch
                checked={formData.overtimeAllowed}
                onChange={() =>
                  setFormData({ ...formData, overtimeAllowed: !formData.overtimeAllowed })
                }
              />
            </div>

            {formData.overtimeAllowed && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Einput
                    title="Max Overtime Per Day (Hours)"
                    type="number"
                    name="maxOvertimePerDay"
                    value={formData.maxOvertimePerDay}
                    handleInputChange={(name: string, value: string) =>
                      setFormData({ ...formData, [name]: value })
                    }
                    placeholder="e.g., 4"
                  />
                  <Einput
                    title="Max Overtime Per Month (Hours)"
                    type="number"
                    name="maxOvertimePerMonth"
                    value={formData.maxOvertimePerMonth}
                    handleInputChange={(name: string, value: string) =>
                      setFormData({ ...formData, [name]: value })
                    }
                    placeholder="e.g., 40"
                  />
                </div>

                <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase">
                    Compensatory Off Rules
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-xl">
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          Comp Off Allowed
                        </p>
                      </div>
                      <Switch
                        checked={formData.overtimeCompensatoryOff}
                        onChange={() =>
                          setFormData({
                            ...formData,
                            overtimeCompensatoryOff: !formData.overtimeCompensatoryOff,
                          })
                        }
                      />
                    </div>
                    <Einput
                      title="Comp Off Validity (Days)"
                      type="number"
                      name="compOffValidityDays"
                      value={formData.compOffValidityDays}
                      handleInputChange={(name: string, value: string) =>
                        setFormData({ ...formData, [name]: value })
                      }
                      placeholder="e.g., 60"
                    />
                    <Einput
                      title="Max Comp Off Balance"
                      type="number"
                      name="maxCompOffBalance"
                      value={formData.maxCompOffBalance}
                      handleInputChange={(name: string, value: string) =>
                        setFormData({ ...formData, [name]: value })
                      }
                      placeholder="e.g., 10"
                    />
                    <Einput
                      title="Min Hours for Comp Off"
                      type="number"
                      name="minimumHoursForCompOff"
                      value={formData.minimumHoursForCompOff}
                      handleInputChange={(name: string, value: string) =>
                        setFormData({ ...formData, [name]: value })
                      }
                      placeholder="e.g., 4"
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        );

      case "misspunch":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-5 border border-slate-200 dark:border-slate-700 rounded-xl">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Enable Missing Punch Rules
                </p>
                <p className="text-sm text-slate-500">Allow missing punch corrections</p>
              </div>
              <Switch
                checked={formData.missingPunchAllowed}
                onChange={() =>
                  setFormData({
                    ...formData,
                    missingPunchAllowed: !formData.missingPunchAllowed,
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between p-5 border border-slate-200 dark:border-slate-700 rounded-xl">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Enable Regularization
                </p>
                <p className="text-sm text-slate-500">
                  Allow employees to regularize attendance
                </p>
              </div>
              <Switch
                checked={formData.regularizationAllowed}
                onChange={() =>
                  setFormData({
                    ...formData,
                    regularizationAllowed: !formData.regularizationAllowed,
                  })
                }
              />
            </div>

            {formData.regularizationAllowed && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Einput
                  title="Regularization Period (Days)"
                  type="number"
                  name="regularizationPeriod"
                  value={formData.regularizationPeriod}
                  handleInputChange={(name: string, value: string) =>
                    setFormData({ ...formData, [name]: value })
                  }
                />
                <Einput
                  title="Max Days to Regularize"
                  type="number"
                  name="regularizationMaxDays"
                  value={formData.regularizationMaxDays}
                  handleInputChange={(name: string, value: string) =>
                    setFormData({ ...formData, [name]: value })
                  }
                />
              </div>
            )}
          </div>
        );

      case "weeklyoff":
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-3 uppercase">
                Weekly Off Pattern
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { value: "fixed", label: "Fixed Weekly Off" },
                  { value: "rotational", label: "Rotational Weekly Off" },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-lg cursor-pointer hover:border-indigo-500 transition-all ${
                      formData.weeklyOffPattern === opt.value
                        ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="weeklyOffPattern"
                      value={opt.value}
                      checked={formData.weeklyOffPattern === opt.value}
                      onChange={(e) =>
                        setFormData({ ...formData, weeklyOffPattern: e.target.value })
                      }
                      className="w-4 h-4 accent-indigo-600"
                    />
                    <span className="text-sm font-semibold text-slate-800 dark:text-white">
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-3 uppercase">
                Weekly Off Days
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {[
                  "sunday",
                  "monday",
                  "tuesday",
                  "wednesday",
                  "thursday",
                  "friday",
                  "saturday",
                ].map((day) => (
                  <label
                    key={day}
                    className={`flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/40 border-2 rounded-lg cursor-pointer hover:border-indigo-500 transition-all ${
                      formData.weeklyOffDays.includes(day)
                        ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.weeklyOffDays.includes(day)}
                      onChange={() => {
                        const exists = formData.weeklyOffDays.includes(day);
                        setFormData({
                          ...formData,
                          weeklyOffDays: exists
                            ? formData.weeklyOffDays.filter((d) => d !== day)
                            : [...formData.weeklyOffDays, day],
                        });
                      }}
                      className="w-4 h-4 accent-indigo-600 cursor-pointer"
                    />
                    <span className="text-sm font-semibold text-slate-800 dark:text-white capitalize">
                      {day}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-xl">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Alternative Off
                </p>
                <Switch
                  checked={formData.weeklyOffAlternative}
                  onChange={() =>
                    setFormData({
                      ...formData,
                      weeklyOffAlternative: !formData.weeklyOffAlternative,
                    })
                  }
                />
              </div>
              <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-xl">
                <p className="text-sm font-bold text-slate-900 dark:text-white">Comp Off</p>
                <Switch
                  checked={formData.weeklyOffCompensatory}
                  onChange={() =>
                    setFormData({
                      ...formData,
                      weeklyOffCompensatory: !formData.weeklyOffCompensatory,
                    })
                  }
                />
              </div>
              <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-xl">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Sandwich Policy
                </p>
                <Switch
                  checked={formData.enableSandwichPolicy}
                  onChange={() =>
                    setFormData({
                      ...formData,
                      enableSandwichPolicy: !formData.enableSandwichPolicy,
                    })
                  }
                />
              </div>
            </div>
          </div>
        );

      case "geofencing":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-5 border border-slate-200 dark:border-slate-700 rounded-xl">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  Enable Geofencing
                </p>
                <p className="text-sm text-slate-500">
                  Enable GPS location based attendance
                </p>
              </div>
              <Switch
                checked={formData.enableGeoFence}
                onChange={() =>
                  setFormData({ ...formData, enableGeoFence: !formData.enableGeoFence })
                }
              />
            </div>

            {formData.enableGeoFence && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Einput
                  title="Allowed Radius (Meters)"
                  type="number"
                  name="allowedRadius"
                  value={formData.allowedRadius}
                  handleInputChange={(name: string, value: string) =>
                    setFormData({ ...formData, [name]: value })
                  }
                  placeholder="e.g., 100"
                />
                <Einput
                  title="Latitude"
                  type="text"
                  name="latitude"
                  value={formData.latitude}
                  handleInputChange={(name: string, value: string) =>
                    setFormData({ ...formData, [name]: value })
                  }
                  placeholder="e.g., 28.6139"
                />
                <Einput
                  title="Longitude"
                  type="text"
                  name="longitude"
                  value={formData.longitude}
                  handleInputChange={(name: string, value: string) =>
                    setFormData({ ...formData, [name]: value })
                  }
                  placeholder="e.g., 77.2090"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-xl">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Mobile Punch
                </p>
                <Switch
                  checked={formData.allowMobilePunch}
                  onChange={() =>
                    setFormData({
                      ...formData,
                      allowMobilePunch: !formData.allowMobilePunch,
                    })
                  }
                />
              </div>
              <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-xl">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Web Punch
                </p>
                <Switch
                  checked={formData.allowWebPunch}
                  onChange={() =>
                    setFormData({ ...formData, allowWebPunch: !formData.allowWebPunch })
                  }
                />
              </div>
              <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-xl">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Biometric Punch
                </p>
                <Switch
                  checked={formData.allowBiometricPunch}
                  onChange={() =>
                    setFormData({
                      ...formData,
                      allowBiometricPunch: !formData.allowBiometricPunch,
                    })
                  }
                />
              </div>
              <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-xl">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Face Recognition
                </p>
                <Switch
                  checked={formData.allowFaceRecognition}
                  onChange={() =>
                    setFormData({
                      ...formData,
                      allowFaceRecognition: !formData.allowFaceRecognition,
                    })
                  }
                />
              </div>
            </div>

            <Eselect
              title="Attendance Source Priority"
              name="attendanceSourcePriority"
              option={[
                { value: "biometric", label: "Biometric > Mobile > Web" },
                { value: "mobile", label: "Mobile > Biometric > Web" },
                { value: "web", label: "Web > Mobile > Biometric" },
                { value: "face", label: "Face Recognition > Biometric > Mobile" },
              ]}
              initialValue={formData.attendanceSourcePriority}
              handleInputChange={(_n: string, v: string) =>
                setFormData({ ...formData, attendanceSourcePriority: v })
              }
            />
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
              Attendance policies
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Create and manage attendance policies — shifts, status rules, overtime, weekly off and geofencing.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <AButton
              type="button"
              variant="primary"
              onClick={() => {
                setEditingPolicy(null);
                setFormData(createInitialFormData());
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
              {policyTableData.length} attendance policies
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

        {showPreviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col">
              <div className="px-6 py-4 flex justify-between items-center border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Policy Preview
                  </h2>
                  <p className="text-md text-slate-500">Review all configuration details</p>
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

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0B1220] p-4 md:p-6">
      {loading && <HashloaderComponent />}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            {editingPolicy ? "Edit Attendance Policy" : "Create Attendance Policy"}
          </h1>
          <p className="text-base text-slate-500 dark:text-slate-400 mt-1">
            Configure all attendance policy settings
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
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
            onClick={saveAttendancePolicy}
            disabled={loading || checkingConflict || Boolean(policyConflict?.exists)}
          >
            {loading
              ? "Saving..."
              : checkingConflict
              ? "Checking..."
              : policyConflict?.exists
              ? "Already Exists (Disabled)"
              : editingPolicy
              ? "Update Policy"
              : "Save Policy"}
          </AButton>
          <AButton
            type="button"
            variant="outline"
            onClick={() => {
              setView("list");
              setEditingPolicy(null);
              setFormData(createInitialFormData());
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
                className="px-3 py-1 rounded-full text-md font-medium bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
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
                      className={`px-2.5 py-0.5 rounded-full text-sm font-semibold whitespace-nowrap ${
                        basicCompleted === 5
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                      }`}
                    >
                      {basicCompleted} / 5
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

      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col">
            <div className="px-6 py-4 flex justify-between items-center border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Policy Preview
                </h2>
                <p className="text-md text-slate-500">Review all configuration details</p>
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
