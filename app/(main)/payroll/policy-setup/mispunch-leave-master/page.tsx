"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import {
  ShieldCheck,
  CalendarCheck,
  Clock,
  Layers,
  Settings,
  RefreshCw,
  HelpCircle,
  X,
  Search,
} from "lucide-react";

import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";
import { onlybranch } from "@/action/branch";
import { useCurrentUser } from "@/app/hooks/use-current-user";

const LEAVE_TYPE_OPTIONS = [
  { label: "CL - Casual Leave", value: "CL" },
  { label: "PL - Paid Leave", value: "PL" },
  { label: "SL - Sick Leave", value: "SL" },
  { label: "CO - Comp Off", value: "CO" },
  { label: "HCL - Half Casual Leave", value: "HCL" },
  { label: "HPL - Half Paid Leave", value: "HPL" },
  { label: "HSL - Half Sick Leave", value: "HSL" },
  { label: "HESL - Half Earned Sick Leave", value: "HESL" },
  { label: "HSSL - Half Special Sick Leave", value: "HSSL" },
  { label: "HCO - Half Comp Off", value: "HCO" },
];

const LEAVE_TYPE_MAP: Record<string, { code: number; name: string }> = {
  CL: { code: 4, name: "CASUAL LEAVE" },
  PL: { code: 5, name: "Paid LEAVE" },
  SL: { code: 6, name: "SICK LEAVE" },
  CO: { code: 9, name: "COMP OFF" },
  HCL: { code: 10, name: "HALF CASUAL LEAVE" },
  HPL: { code: 120, name: "HALF PAID LEAVE" },
  HSL: { code: 121, name: "HALF SICK LEAVE" },
  HESL: { code: 122, name: "HALF EARNED SICK LEAVE" },
  HSSL: { code: 123, name: "HALF SPECIAL SICK LEAVE" },
  HCO: { code: 104, name: "HALF COMP OFF" },
};

const APP_TYPE_OPTIONS = [
  { label: "USER & HR", value: "USER & HR" },
  { label: "HR", value: "HR" },
];

const ASSESSABLE_TYPE_OPTIONS = [
  { label: "1 → Full Day Leave", value: "1" },
  { label: "2 → Half Day Leave", value: "2" },
  { label: "3 → Full Leave Without Payment", value: "3" },
  { label: "4 → Half Day Leave Without Pay", value: "4" },
];

const PresentValueOptions = [
  { label: "Actual", value: "Actual" },
  { label: "0", value: "0" },
  { label: ".25", value: ".25" },
  { label: ".50", value: ".50" },
  { label: ".65", value: ".65" },
  { label: ".75", value: ".75" },
  { label: "-1", value: "-1" },
];

const AbsentValueOptions = [
  { label: "Actual", value: "Actual" },
  { label: "0", value: "0" },
  { label: ".25", value: ".25" },
  { label: ".50", value: ".50" },
  { label: ".65", value: ".65" },
  { label: ".75", value: ".75" },
  { label: "-1", value: "-1" },
  { label: "2", value: "2" },
];

const LeaveValueOptions = [
  { label: "0", value: "0" },
  { label: "1", value: "1" },
  { label: ".5", value: ".5" },
  { label: ".25", value: ".25" },
];

const CARRY_FORWARD_OPTIONS = [
  { label: "1 (Leave addon in next month)", value: "1" },
  { label: "NULL (Leave not addon in next month)", value: "null" },
];

const BACK_DATE_OPTIONS = [
  { label: "Back Date NOT Allowed", value: "1" },
  { label: "Back Date Allowed", value: "null" },
];

const AUTO_APPROVE_OPTIONS = [
  { label: "0", value: "0" },
  { label: "1", value: "1" },
];

const MIN_BALANCE_OPTIONS = [
  { label: "1", value: "1" },
  { label: "0.5", value: "0.5" },
];

const FIELD_GUIDE_SECTIONS = [
  {
    id: "core",
    title: "1. Core Policy Setup",
    icon: Layers,
    items: [
      {
        title: "Policy Mode (Leave vs. Mispunch)",
        keywords: "policy mode type leave mispunch core setup",
        content: (
          <>
            <strong>Leave Policy:</strong> Use for employee leaves (like CL, PL, SL) to deduct leave balance and set monthly limits.<br />
            <strong>Mispunch Policy:</strong> Use when employee came to office but forgot to punch in/out.
          </>
        ),
      },
      {
        title: "Leave Type (Predefined Categories)",
        keywords: "leave type categories cl pl sl co hcl hpl hsl hesl hssl hco master",
        content: (
          <>
            Main leave categories: <strong>CL</strong>, <strong>PL</strong>, <strong>SL</strong>, <strong>CO</strong>, <strong>HCL</strong>, <strong>HPL</strong>, <strong>HSL</strong>, <strong>HESL</strong>, <strong>HSSL</strong>, <strong>HCO</strong>.
          </>
        ),
      },
      {
        title: "Status (Mispunch Status)",
        keywords: "status mispunch abbr abbreviation mp tr to code short",
        content: (
          <>
            Short code for mispunch reason (e.g. <strong>MP</strong>, <strong>TR</strong>, <strong>TO</strong>).
          </>
        ),
      },
    ],
  },
  {
    id: "reason",
    title: "2. Reason Name & Attendance Values",
    icon: Settings,
    items: [
      {
        title: "Reason Name / Leave Name",
        keywords: "reason name leave name policy title descriptive identity",
        content: (
          <>
            Full name that employees will see in dropdown when applying.
          </>
        ),
      },
      {
        title: "Present Value & Absent Value",
        keywords: "present value absent score attendance credit penalty actual dtl1 dtl2",
        content: (
          <>
            <strong>Present Value:</strong> 1.0 = Full Day, 0.5 = Half Day, 0 = No Present.<br />
            <strong>Absent Value:</strong> 1.0 = Full Day, 0.5 = Half Day, 0 = Not Absent.
          </>
        ),
      },
      {
        title: "Leave Value (ERP)",
        keywords: "leave value erp dtl3 deduction full half day calculation",
        colSpan: true,
        content: (
          <>
            Deducts leave from balance in ERP: <strong>1.0</strong> = Full Day Leave, <strong>0.5</strong> = Half Day Leave.
          </>
        ),
      },
    ],
  },
  {
    id: "limit",
    title: "3. Monthly Leave Limit & Cloud Leave Value",
    icon: CalendarCheck,
    items: [
      {
        title: "Monthly Leave Limit (Count)",
        keywords: "monthly leave limit count max frequency num1 unlimited quota",
        content: <>How many times an employee can apply in current month (0 = unlimited).</>,
      },
      {
        title: "Leave Value (Cloud)",
        keywords: "leave value cloude mobile app num2 weight score cloud",
        content: <>Deducts leave from balance on Cloud / Mobile App (1.0, 0.5, 0).</>,
      },
    ],
  },
  {
    id: "rules",
    title: "4. Leave Policy Constraints & Quota Rules",
    icon: CalendarCheck,
    items: [
      {
        title: "Leave / Assessable Type",
        keywords: "assessable column salary calculation lwp without pay full half day",
        content: <>1: Full Day Paid, 2: Half Day Paid, 3: Full LWP, 4: Half LWP.</>,
      },
      {
        title: "Minimum Value (MIN_VALUE)",
        keywords: "minimum bal balance req min_value half day",
        content: <>1 = only full day leave, 0.5 = both full day and half day leaves.</>,
      },
      {
        title: "Continuous Max Days",
        keywords: "continuous max days consecutive stretch limit",
        content: <>Maximum number of leave days that can be taken together in one go.</>,
      },
      {
        title: "Days Front (CC_Group) & Days Back (CC_Ledg)",
        keywords: "days front cc_group advance back cc_ledg",
        content: <>Days in advance and past days allowed for applying.</>,
      },
      {
        title: "Carry Forward (is_carry)",
        keywords: "carry forward is_carry balance lapse addon",
        content: <>1 = Add remaining leave balance to next month; NULL = Do not add.</>,
      },
      {
        title: "Back Date Rule (dis_back_date)",
        keywords: "back date rule dis_back_date allowed blocked",
        content: <>Allowed (NULL) or Blocked (1) for past dates.</>,
      },
    ],
  },
  {
    id: "access",
    title: "5. Policy Access Target (User & HR vs. HR Portal)",
    icon: ShieldCheck,
    items: [
      {
        title: "Policy Type",
        keywords: "user hr portal export_type app_type",
        colSpan: true,
        content: <><strong>USER & HR:</strong> Mobile App & Self-Service Portal. <strong>HR:</strong> Only HR Admin Portal.</>,
      },
    ],
  },
];

const showToast = (
  msg: string,
  type: "success" | "error" | "warning" | "info"
) => {
  Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 4000,
    timerProgressBar: true,
  }).fire({ icon: type, title: msg });
};

export default function LeaveMispunchPolicyPage() {
  const user = useCurrentUser();
  const topRef = useRef<HTMLDivElement>(null);

  const [policyType, setPolicyType] = useState<"Leave" | "Mispunch">("Leave");
  const [formData, setFormData] = useState({
    Misc_Name: "",
    Misc_Abbr: "",
    Misc_Dtl1: "",
    Misc_Dtl2: "",
    Misc_Dtl3: "",
    Misc_Num1: "",
    Misc_Num2: "",
    Loc_Code: "",
    CC_Group: "",
    CC_Ledg: "",
    Assessable_Column: "",
    MIN_VALUE: "",
    Continuous_Max: "",
    is_carry: "",
    dis_back_date: "",
    auto_approve: "0",
    Policy_type: "",
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [branchOptions, setBranchOptions] = useState<{ value: string; label: string }[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isLoadingTable, setIsLoadingTable] = useState(false);
  const [policyList, setPolicyList] = useState<any[]>([]);
  const [editingMiscCode, setEditingMiscCode] = useState<number | string | null>(null);
  const [editingUtd, setEditingUtd] = useState<number | string | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [helpSearch, setHelpSearch] = useState("");

  useEffect(() => {
    const loadBranches = async () => {
      if (!user) return;
      try {
        const response = await onlybranch(user);
        if (response?.data && Array.isArray(response.data)) {
          const formatted = response.data.map((b: any) => ({
            value: String(b.Code ?? b.value),
            label: `${b.Code ?? b.value} - ${b.Name ?? b.label}`,
          }));
          setBranchOptions(formatted);
          if (user?.branch) {
            setFormData((prev) => ({ ...prev, Loc_Code: String(user.branch) }));
          } else if (formatted.length > 0) {
            setFormData((prev) => ({ ...prev, Loc_Code: formatted[0].value }));
          }
        }
      } catch (error) {
        console.error("Error loading branch options:", error);
      }
    };
    loadBranches();
  }, [user]);

  const fetchPolicies = async () => {
    if (!user) return;
    setIsLoadingTable(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/DefaultMaster/getLeaveMispunchPolicies`,
        { Loc_Code: user?.branch },
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );

      if (response.data?.success && Array.isArray(response.data.data)) {
        const formatted = response.data.data.map((item: any) => {
          const isLeaveItem =
            item.Assessable_Column !== null && item.Assessable_Column !== undefined;
          const assessLabel = isLeaveItem
            ? ASSESSABLE_TYPE_OPTIONS.find(
                (o) => o.value === String(item.Assessable_Column)
              )?.label || String(item.Assessable_Column)
            : "NULL (Mispunch)";

          const appTypeLabel =
            item.Export_Type === 1 ||
            item.Export_Type === "1" ||
            item.App_Type === "User" ||
            item.App_Type === "USER & HR" ||
            item.App_Type === "USER&HR"
              ? "USER & HR"
              : item.Export_Type === 2 ||
                item.Export_Type === "2" ||
                item.App_Type === "HR"
              ? "HR"
              : item.App_Type || "-";

          const isMinOne =
            item.MIN_VALUE === 1 ||
            item.MIN_VALUE === "1" ||
            item.MIN_VALUE === 1.0 ||
            item.MIN_VALUE === "1.0";

          return {
            id: item.UTD || item.Misc_Code,
            UTD: item.UTD,
            Misc_Code: item.Misc_Code,
            policyType: isLeaveItem ? "Leave" : "Mispunch",
            Misc_Name: item.Misc_Name,
            Misc_Abbr: item.Misc_Abbr,
            Loc_Code: item.Loc_code,
            Loc_Name: item.Loc_Name || item.Loc_code,
            Assessable_Column: assessLabel,
            rawAssessable: item.Assessable_Column,
            Misc_Num1:
              item.Misc_Num1 !== null && item.Misc_Num1 !== undefined
                ? String(item.Misc_Num1)
                : "-",
            rawMiscNum1: item.Misc_Num1?.toString() ?? "0",
            Misc_Num2:
              item.Misc_Num2 !== null && item.Misc_Num2 !== undefined
                ? String(item.Misc_Num2)
                : "-",
            rawMiscNum2: item.Misc_Num2?.toString() ?? "0",
            Misc_Dtl1: item.Misc_Dtl1 || "-",
            Misc_Dtl2: item.Misc_Dtl2 || "-",
            Misc_Dtl3: item.Misc_Dtl3 ?? "-",
            CC_Group: item.CC_Group ?? "-",
            CC_Ledg: item.CC_Ledg ?? "-",
            MIN_VALUE: isMinOne ? "1" : "NULL",
            rawMinValue: isMinOne ? "1" : "0.5",
            Continuous_Max: item.Continuous_Max ?? "-",
            is_carry:
              item.is_carry === 1
                ? "1 (Addon in next month)"
                : "NULL (Not addon in next month)",
            rawCarry: item.is_carry === 1 ? "1" : "null",
            dis_back_date:
              item.dis_back_date === 1 ? "Not Allowed (1)" : "Allowed (NULL)",
            rawBackDate: item.dis_back_date === 1 ? "1" : "null",
            auto_approve:
              item.auto_approve === true ||
              item.auto_approve === 1 ||
              item.auto_approve === "1"
                ? "True (1)"
                : "False (0)",
            rawAutoApprove:
              item.auto_approve === true ||
              item.auto_approve === 1 ||
              item.auto_approve === "1"
                ? "1"
                : "0",
            Policy_type: appTypeLabel,
          };
        });
        setPolicyList(formatted);
      }
    } catch (error) {
      console.error("Error fetching policy list:", error);
    } finally {
      setIsLoadingTable(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, [user]);

  const isPolicyInTable = useMemo(() => {
    if (policyType === "Leave") {
      const currentAbbr = (formData.Misc_Abbr || "").trim().toUpperCase();
      const currentName = (formData.Misc_Name || "").trim().toUpperCase();
      const mappedCode =
        currentAbbr && LEAVE_TYPE_MAP[currentAbbr]
          ? LEAVE_TYPE_MAP[currentAbbr].code
          : null;

      return policyList.some(
        (p) =>
          p.policyType === "Leave" &&
          ((mappedCode && Number(p.Misc_Code) === mappedCode) ||
            (currentAbbr &&
              String(p.Misc_Abbr || "").trim().toUpperCase() === currentAbbr) ||
            (currentName &&
              String(p.Misc_Name || "").trim().toUpperCase() === currentName) ||
            (editingMiscCode && Number(p.Misc_Code) === Number(editingMiscCode)) ||
            (editingUtd && p.UTD === editingUtd))
      );
    } else {
      return Boolean(
        (editingMiscCode &&
          policyList.some(
            (p) =>
              p.policyType === "Mispunch" &&
              Number(p.Misc_Code) === Number(editingMiscCode)
          )) ||
          (editingUtd &&
            policyList.some(
              (p) => p.policyType === "Mispunch" && p.UTD === editingUtd
            ))
      );
    }
  }, [
    policyType,
    formData.Misc_Abbr,
    formData.Misc_Name,
    editingMiscCode,
    editingUtd,
    policyList,
  ]);

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const handlePolicyTypeChange = (value: "Leave" | "Mispunch") => {
    setPolicyType(value);
    setValidationErrors({});
    setEditingMiscCode(null);
    setEditingUtd(null);
    setFormData({
      Misc_Name: "",
      Misc_Abbr: "",
      Misc_Dtl1: "",
      Misc_Dtl2: "",
      Misc_Dtl3: "",
      Misc_Num1: "",
      Misc_Num2: "",
      Loc_Code: user?.branch
        ? String(user.branch)
        : branchOptions[0]?.value || "",
      CC_Group: "",
      CC_Ledg: "",
      Assessable_Column: "",
      MIN_VALUE: "",
      Continuous_Max: "",
      is_carry: "",
      dis_back_date: "",
      auto_approve: "0",
      Policy_type: "",
    });
  };

  const handleLeaveTypeChange = (name: string, value: string) => {
    handleInputChange(name, value);
    const mapping = LEAVE_TYPE_MAP[value];
    if (!mapping) return;

    const targetCode = mapping.code;
    const existingPolicy = policyList.find(
      (p) =>
        (Number(p.Misc_Code) === targetCode ||
          String(p.Misc_Abbr || "").toUpperCase() === value.toUpperCase()) &&
        p.policyType === "Leave"
    );

    if (existingPolicy) {
      handleRowDoubleClick(existingPolicy);
      setFormData((prev) => ({ ...prev, Misc_Abbr: value }));
    } else {
      setEditingMiscCode(null);
      setEditingUtd(null);
      setFormData((prev) => ({
        ...prev,
        Misc_Abbr: value,
        Misc_Name: mapping.name,
      }));
    }
  };

  const handleAssessableTypeChange = (name: string, value: string) => {
    handleInputChange(name, value);
    if (value === "2" || value === "4") {
      handleInputChange("Misc_Dtl3", ".5");
    } else if (value === "1" || value === "3") {
      handleInputChange("Misc_Dtl3", "1");
    }
  };

  const handleRowDoubleClick = (rowData: any) => {
    const pType = rowData.policyType === "Leave" ? "Leave" : "Mispunch";
    setPolicyType(pType);
    setEditingMiscCode(rowData.Misc_Code);
    setEditingUtd(rowData.UTD || null);
    setFormData({
      Misc_Name: rowData.Misc_Name || "",
      Misc_Abbr: rowData.Misc_Abbr || "",
      Misc_Dtl1:
        rowData.Misc_Dtl1 === "-" ? "Actual" : rowData.Misc_Dtl1 || "Actual",
      Misc_Dtl2:
        rowData.Misc_Dtl2 === "-" ? "Actual" : rowData.Misc_Dtl2 || "Actual",
      Misc_Dtl3: String(
        rowData.Misc_Dtl3 === "-"
          ? pType === "Leave"
            ? "1"
            : "0"
          : rowData.Misc_Dtl3 ?? "0"
      ),
      Misc_Num1: rowData.rawMiscNum1 || "0",
      Misc_Num2: rowData.rawMiscNum2 || "0",
      Loc_Code: String(rowData.Loc_Code || ""),
      CC_Group: String(rowData.CC_Group === "-" ? "0" : rowData.CC_Group || "0"),
      CC_Ledg: String(rowData.CC_Ledg === "-" ? "0" : rowData.CC_Ledg || "0"),
      Assessable_Column: rowData.rawAssessable
        ? String(rowData.rawAssessable)
        : pType === "Leave"
        ? "1"
        : "",
      MIN_VALUE: rowData.rawMinValue
        ? String(rowData.rawMinValue)
        : rowData.MIN_VALUE === "1" || rowData.MIN_VALUE === 1
        ? "1"
        : "0.5",
      Continuous_Max: String(
        rowData.Continuous_Max === "-" ? "0" : rowData.Continuous_Max || "0"
      ),
      is_carry: rowData.rawCarry || "null",
      dis_back_date: rowData.rawBackDate || "null",
      auto_approve: rowData.rawAutoApprove || "0",
      Policy_type:
        (rowData.Policy_type || rowData.App_Type) === "HR" ? "HR" : "USER & HR",
    });

    setTimeout(() => {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.Misc_Name || !formData.Misc_Name.trim()) {
      errors.Misc_Name = "Policy Name is required";
    }
    if (!formData.Misc_Abbr || !formData.Misc_Abbr.trim()) {
      errors.Misc_Abbr =
        policyType === "Leave"
          ? "Leave Type is required"
          : "Abbreviation (Misc_Abbr) is required";
    }
    if (
      !formData.Policy_type ||
      (formData.Policy_type !== "USER & HR" &&
        formData.Policy_type !== "User" &&
        formData.Policy_type !== "HR")
    ) {
      errors.Policy_type = "Valid Policy Type is required";
    }

    if (policyType === "Leave") {
      if (
        formData.Misc_Dtl3 === "" ||
        isNaN(Number(formData.Misc_Dtl3)) ||
        Number(formData.Misc_Dtl3) < 0
      ) {
        errors.Misc_Dtl3 = "Valid non-negative leave value required";
      }
      if (
        !formData.Assessable_Column ||
        ![1, 2, 3, 4].includes(Number(formData.Assessable_Column))
      ) {
        errors.Assessable_Column = "Assessable Leave Type is required";
      }
      if (
        formData.MIN_VALUE === "" ||
        (formData.MIN_VALUE !== "1" && formData.MIN_VALUE !== "0.5")
      ) {
        errors.MIN_VALUE = "Minimum Value is required (1 or 0.5)";
      }
      if (
        formData.Continuous_Max === "" ||
        isNaN(Number(formData.Continuous_Max)) ||
        Number(formData.Continuous_Max) < 0
      ) {
        errors.Continuous_Max = "Continuous Max must be >= 0";
      }
    }

    if (
      formData.CC_Group !== "" &&
      (isNaN(Number(formData.CC_Group)) || Number(formData.CC_Group) < 0)
    ) {
      errors.CC_Group = "Must be a valid positive number";
    }
    if (
      formData.CC_Ledg !== "" &&
      (isNaN(Number(formData.CC_Ledg)) || Number(formData.CC_Ledg) < 0)
    ) {
      errors.CC_Ledg = "Must be a valid positive number";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (
      typeof user?.branch === "string" ||
      user?.branch?.toString().includes(",")
    ) {
      Swal.fire({
        icon: "warning",
        title: "Not Allowed",
        text: "Multi branch not allowed to save entry",
      });
      return;
    }

    if (!validateForm()) {
      showToast("Please fill required fields before submitting it", "warning");
      return;
    }

    const isLeave = policyType === "Leave";
    const fixedLeaveCode =
      isLeave && formData.Misc_Abbr && LEAVE_TYPE_MAP[formData.Misc_Abbr]
        ? LEAVE_TYPE_MAP[formData.Misc_Abbr].code
        : undefined;

    if (isLeave && fixedLeaveCode) {
      const alreadyExists = policyList.some(
        (p) =>
          (Number(p.Misc_Code) === fixedLeaveCode ||
            String(p.Misc_Abbr || "").toUpperCase() ===
              String(formData.Misc_Abbr || "").toUpperCase()) &&
          p.policyType === "Leave"
      );
      if (alreadyExists || (editingMiscCode && isPolicyInTable)) {
        showToast(
          "This Leave Policy already exists. Please use the Update button.",
          "warning"
        );
        return;
      }
    } else if (editingMiscCode && isPolicyInTable) {
      showToast(
        "Policy already selected. Please use the Update button to modify it.",
        "warning"
      );
      return;
    }

    setIsSaving(true);
    try {
      const payload: Record<string, any> = {
        Misc_Code: fixedLeaveCode,
        Misc_Name: formData.Misc_Name.trim().toUpperCase(),
        Misc_Abbr: formData.Misc_Abbr
          ? formData.Misc_Abbr.trim()
          : isLeave
          ? "CL"
          : "",
        Misc_Dtl1: formData.Misc_Dtl1 || "Actual",
        Misc_Dtl2: formData.Misc_Dtl2 || "Actual",
        Misc_Dtl3: isLeave ? String(formData.Misc_Dtl3 || "0") : "0",
        Misc_Num1:
          formData.Misc_Num1 !== "" && formData.Misc_Num1 !== null
            ? Number(formData.Misc_Num1)
            : 0,
        Misc_Num2:
          formData.Misc_Num2 !== "" && formData.Misc_Num2 !== null
            ? Number(formData.Misc_Num2)
            : 0,
        Loc_Code: Number(
          formData.Loc_Code || user?.branch || branchOptions[0]?.value || 0
        ),
        App_Type: formData.Policy_type || "USER & HR",
        dis_back_date: formData.dis_back_date === "1" ? 1 : null,
        auto_approve: formData.auto_approve === "1" ? 1 : 0,
        CC_Group: formData.CC_Group !== "" ? Number(formData.CC_Group) : 0,
        CC_Ledg: formData.CC_Ledg !== "" ? Number(formData.CC_Ledg) : 0,
      };

      if (isLeave) {
        payload.Assessable_Column = Number(formData.Assessable_Column);
        payload.MIN_VALUE = formData.MIN_VALUE === "1" ? 1 : null;
        payload.Continuous_Max =
          formData.Continuous_Max !== "" ? Number(formData.Continuous_Max) : 0;
        payload.is_carry = formData.is_carry === "1" ? 1 : null;
      } else {
        payload.Assessable_Column = null;
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/DefaultMaster/insertLeaveMispunchPolicy`,
        payload,
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );

      if (response.data?.success) {
        showToast(
          response.data.message || "Policy Saved Successfully",
          "success"
        );
        await fetchPolicies();
        handleReset();
      } else {
        showToast(
          response.data?.message || "Failed to save policy",
          "error"
        );
      }
    } catch (error: any) {
      console.error("API error while saving policy:", error);
      if (error?.response?.status === 409) {
        showToast(
          error.response.data?.message ||
            "This Leave/Mispunch Policy Already Exist",
          "warning"
        );
      } else {
        showToast(
          error?.response?.data?.message ||
            "Error occurred while saving policy. Please try again.",
          "error"
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdate = async () => {
    const isLeave = policyType === "Leave";
    const fixedLeaveCode =
      isLeave && formData.Misc_Abbr && LEAVE_TYPE_MAP[formData.Misc_Abbr]
        ? LEAVE_TYPE_MAP[formData.Misc_Abbr].code
        : editingMiscCode
        ? Number(editingMiscCode)
        : undefined;

    if (!editingMiscCode && !fixedLeaveCode) {
      showToast(
        "Please select a Leave Type or double-click any row in the table to update",
        "warning"
      );
      return;
    }

    if (!isPolicyInTable) {
      showToast(
        "This policy does not exist in the table yet. Please click Save instead.",
        "warning"
      );
      return;
    }

    if (
      typeof user?.branch === "string" ||
      user?.branch?.toString().includes(",")
    ) {
      Swal.fire({
        icon: "warning",
        title: "Not Allowed",
        text: "Multi branch not allowed to update entry",
      });
      return;
    }

    if (!validateForm()) {
      showToast("Please fix the errors in the form before submitting", "warning");
      return;
    }

    setIsUpdating(true);
    try {
      let targetUtd = editingUtd;
      if (!targetUtd && fixedLeaveCode) {
        const matchedPolicy = policyList.find(
          (p) =>
            (Number(p.Misc_Code) === fixedLeaveCode ||
              String(p.Misc_Abbr || "").toUpperCase() ===
                String(formData.Misc_Abbr || "").toUpperCase()) &&
            p.policyType === "Leave"
        );
        if (matchedPolicy?.UTD) targetUtd = matchedPolicy.UTD;
      }

      const payload: Record<string, any> = {
        Misc_Code: fixedLeaveCode,
        Misc_Name: formData.Misc_Name.trim().toUpperCase(),
        Misc_Abbr: formData.Misc_Abbr
          ? formData.Misc_Abbr.trim()
          : isLeave
          ? "CL"
          : "",
        Misc_Dtl1: formData.Misc_Dtl1 || "Actual",
        Misc_Dtl2: formData.Misc_Dtl2 || "Actual",
        Misc_Dtl3: isLeave ? String(formData.Misc_Dtl3 || "0") : "0",
        Misc_Num1:
          formData.Misc_Num1 !== "" && formData.Misc_Num1 !== null
            ? Number(formData.Misc_Num1)
            : 0,
        Misc_Num2:
          formData.Misc_Num2 !== "" && formData.Misc_Num2 !== null
            ? Number(formData.Misc_Num2)
            : 0,
        Loc_Code: Number(
          formData.Loc_Code || user?.branch || branchOptions[0]?.value || 0
        ),
        App_Type: formData.Policy_type || "USER & HR",
        dis_back_date: formData.dis_back_date === "1" ? 1 : null,
        auto_approve: formData.auto_approve === "1" ? 1 : 0,
        CC_Group: formData.CC_Group !== "" ? Number(formData.CC_Group) : 0,
        CC_Ledg: formData.CC_Ledg !== "" ? Number(formData.CC_Ledg) : 0,
      };

      if (targetUtd) payload.UTD = Number(targetUtd);

      if (isLeave) {
        payload.Assessable_Column = Number(formData.Assessable_Column);
        payload.MIN_VALUE = formData.MIN_VALUE === "1" ? 1 : null;
        payload.Continuous_Max =
          formData.Continuous_Max !== "" ? Number(formData.Continuous_Max) : 0;
        payload.is_carry = formData.is_carry === "1" ? 1 : null;
      } else {
        payload.Assessable_Column = null;
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/DefaultMaster/updateLeaveMispunchPolicy`,
        payload,
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );

      if (response.data?.success) {
        showToast(
          response.data.message || "Policy Updated Successfully",
          "success"
        );
        await fetchPolicies();
        handleReset();
      } else {
        showToast(
          response.data?.message || "Failed to update policy",
          "error"
        );
      }
    } catch (error: any) {
      console.error("API error while updating policy:", error);
      showToast(
        error?.response?.data?.message ||
          "Error occurred while updating policy. Please try again.",
        "error"
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleReset = () => {
    setEditingMiscCode(null);
    setEditingUtd(null);
    setFormData({
      Misc_Name: "",
      Misc_Abbr: "",
      Misc_Dtl1: "",
      Misc_Dtl2: "",
      Misc_Dtl3: "",
      Misc_Num1: "",
      Misc_Num2: "",
      Loc_Code: user?.branch
        ? String(user.branch)
        : branchOptions[0]?.value || "",
      CC_Group: "",
      CC_Ledg: "",
      Assessable_Column: "",
      MIN_VALUE: "",
      Continuous_Max: "",
      is_carry: "",
      dis_back_date: "",
      auto_approve: "0",
      Policy_type: "",
    });
    setValidationErrors({});
  };

  const handleDeactivate = async (rowData: any) => {
    const result = await Swal.fire({
      title: "Deactivate Policy?",
      text: `Are you sure you want to deactivate "${rowData.Misc_Name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Deactivate",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    try {
      const isLeave = rowData.policyType === "Leave";
      const payload: Record<string, any> = {
        Misc_Code: Number(rowData.Misc_Code),
        Misc_Name: String(rowData.Misc_Name).trim().toUpperCase(),
        Misc_Abbr: rowData.Misc_Abbr || "INACTIVE",
        Misc_Dtl1:
          rowData.Misc_Dtl1 === "-" ? "Actual" : rowData.Misc_Dtl1 || "Actual",
        Misc_Dtl2:
          rowData.Misc_Dtl2 === "-" ? "Actual" : rowData.Misc_Dtl2 || "Actual",
        Misc_Dtl3: isLeave
          ? String(
              rowData.Misc_Dtl3 === "-" ? "0" : rowData.Misc_Dtl3 ?? "0"
            )
          : "0",
        Misc_Num1:
          rowData.rawMiscNum1 !== "" && rowData.rawMiscNum1 !== null
            ? Number(rowData.rawMiscNum1)
            : 0,
        Misc_Num2:
          rowData.rawMiscNum2 !== "" && rowData.rawMiscNum2 !== null
            ? Number(rowData.rawMiscNum2)
            : 0,
        Loc_Code: Number(rowData.Loc_Code),
        App_Type: "Deactive",
        dis_back_date: rowData.rawBackDate === "1" ? 1 : null,
        auto_approve: rowData.rawAutoApprove === "1" ? 1 : 0,
      };

      if (rowData.UTD) payload.UTD = Number(rowData.UTD);

      if (isLeave) {
        payload.Assessable_Column = rowData.rawAssessable
          ? Number(rowData.rawAssessable)
          : null;
        payload.CC_Group =
          rowData.CC_Group !== "-" && rowData.CC_Group !== ""
            ? Number(rowData.CC_Group)
            : 0;
        payload.CC_Ledg =
          rowData.CC_Ledg !== "-" && rowData.CC_Ledg !== ""
            ? Number(rowData.CC_Ledg)
            : 0;
        payload.MIN_VALUE =
          rowData.MIN_VALUE !== "-" && rowData.MIN_VALUE !== ""
            ? Number(rowData.MIN_VALUE)
            : 0;
        payload.Continuous_Max =
          rowData.Continuous_Max !== "-" && rowData.Continuous_Max !== ""
            ? Number(rowData.Continuous_Max)
            : 0;
        payload.is_carry = rowData.rawCarry === "1" ? 1 : null;
      } else {
        payload.Assessable_Column = null;
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/DefaultMaster/updateLeaveMispunchPolicy`,
        payload,
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );

      if (response.data?.success) {
        showToast(
          response.data.message || "Policy Deactivated Successfully",
          "success"
        );
        setEditingMiscCode(null);
        setEditingUtd(null);
        await fetchPolicies();
      } else {
        showToast(
          response.data?.message || "Failed to deactivate policy",
          "error"
        );
      }
    } catch (error: any) {
      console.error("API error while deactivating policy:", error);
      showToast(
        error?.response?.data?.message ||
          "Error occurred while deactivating policy",
        "error"
      );
    }
  };

  const tableColumns = useMemo(() => {
    const actionColumn = {
      Header: "Action",
      accessor: "action",
      Cell: ({ row }: any) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDeactivate(row.original);
          }}
          className="px-2.5 py-1 rounded-md text-md font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 transition-colors"
          title="Deactivate Policy"
        >
          Deactivate
        </button>
      ),
    };

    if (policyType === "Mispunch") {
      return [
        { Header: "Sr No", accessor: "srno" },
        { Header: "Type", accessor: "policyType" },
        { Header: "Mispunch Reason", accessor: "Misc_Name" },
        { Header: "Status", accessor: "Misc_Abbr" },
        { Header: "Present Value", accessor: "Misc_Dtl1" },
        { Header: "Absent Value", accessor: "Misc_Dtl2" },
        { Header: "Monthly Limit", accessor: "Misc_Num1" },
        { Header: "Days Front", accessor: "CC_Group" },
        { Header: "Days Back", accessor: "CC_Ledg" },
        { Header: "Back Date Rule", accessor: "dis_back_date" },
        { Header: "Auto Approve", accessor: "auto_approve" },
        { Header: "App Type", accessor: "Policy_type" },
        actionColumn,
      ];
    }

    return [
      { Header: "Sr No", accessor: "srno" },
      { Header: "Type", accessor: "policyType" },
      { Header: "Leave Name", accessor: "Misc_Name" },
      { Header: "Leave Type", accessor: "Misc_Abbr" },
      { Header: "Present Value", accessor: "Misc_Dtl1" },
      { Header: "Absent Value", accessor: "Misc_Dtl2" },
      { Header: "Leave Value (ERP)", accessor: "Misc_Dtl3" },
      { Header: "Monthly Leave Limit", accessor: "Misc_Num1" },
      { Header: "Leave Value (Cloud)", accessor: "Misc_Num2" },
      { Header: "Assessable Type", accessor: "Assessable_Column" },
      { Header: "Days Front", accessor: "CC_Group" },
      { Header: "Days Back", accessor: "CC_Ledg" },
      { Header: "Minimum Value", accessor: "MIN_VALUE" },
      { Header: "Max Count", accessor: "Continuous_Max" },
      { Header: "Carry Fwd", accessor: "is_carry" },
      { Header: "Back Date Rule", accessor: "dis_back_date" },
      { Header: "Auto Approve", accessor: "auto_approve" },
      { Header: "App Type", accessor: "Policy_type" },
      actionColumn,
    ];
  }, [policyType]);

  const displayedPolicies = useMemo(() => {
    return policyList
      .filter((p) => p.policyType === policyType)
      .map((p, idx) => ({ ...p, srno: idx + 1 }));
  }, [policyList, policyType]);

  const fieldCls = "!h-12 rounded-lg";

  return (
    <div
      ref={topRef}
      className="min-h-screen bg-[#f8fafc] dark:bg-[#0B1220] p-4 md:p-6"
    >
      {(isLoadingTable || isSaving || isUpdating) && <HashloaderComponent />}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Leave & mispunch master
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Leave types and mispunch reasons, with how each affects attendance and balance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <AButton
              type="button"
              variant={policyType === "Leave" ? "primary" : "outline"}
              onClick={() => handlePolicyTypeChange("Leave")}
              className="!border-0"
            >
              <CalendarCheck className="w-4 h-4" />
              Leave
            </AButton>
            <AButton
              type="button"
              variant={policyType === "Mispunch" ? "primary" : "outline"}
              onClick={() => handlePolicyTypeChange("Mispunch")}
              className="!border-0"
            >
              <Clock className="w-4 h-4" />
              Mispunch
            </AButton>
          </div>

          <AButton
            type="button"
            variant="outline"
            onClick={() => setIsHelpOpen(true)}
          >
            <HelpCircle className="w-4 h-4" />
            Guide (?)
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

      {/* Form Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-5 mb-6 space-y-6">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {policyType === "Leave" ? "Add leave policy" : "Add mispunch reason"}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Values: 1 = full day · 0.5 = half day · 0 = none · Actual = as punched
          </p>
        </div>

        {/* Section 1 */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
            <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-600 text-xs flex items-center justify-center">
              1
            </span>
            <span>
              {policyType === "Leave" ? "Leave type & name" : "Mispunch reason & code"}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {policyType === "Leave" ? (
              <>
                <div>
                  <Eselect
                    title="Leave Type (Select leave type like CL, PL, SL)"
                    redlabel="*"
                    name="Misc_Abbr"
                    option={LEAVE_TYPE_OPTIONS}
                    initialValue={formData.Misc_Abbr}
                    handleInputChange={handleLeaveTypeChange}
                    className={fieldCls}
                  />
                  {validationErrors.Misc_Abbr && (
                    <p className="text-rose-500 text-xs mt-1">
                      {validationErrors.Misc_Abbr}
                    </p>
                  )}
                </div>
                <Einput
                  title="Leave Name (Enter full name like Casual Leave, Sick Leave)"
                  redlabel="*"
                  type="text"
                  name="Misc_Name"
                  value={formData.Misc_Name}
                  handleInputChange={handleInputChange}
                  placeholder="e.g. CASUAL LEAVE"
                  errorMessage={validationErrors.Misc_Name}
                  className={fieldCls}
                />
              </>
            ) : (
              <>
                <Einput
                  title="Mispunch Reason (Enter reason like Traffic Delay, Machine Issue)"
                  redlabel="*"
                  type="text"
                  name="Misc_Name"
                  value={formData.Misc_Name}
                  handleInputChange={handleInputChange}
                  placeholder="e.g. Forgot to punch"
                  errorMessage={validationErrors.Misc_Name}
                  className={fieldCls}
                />
                <Einput
                  title="Status (Enter code like MP, TR, TO)"
                  redlabel="*"
                  type="text"
                  name="Misc_Abbr"
                  value={formData.Misc_Abbr}
                  handleInputChange={handleInputChange}
                  placeholder="e.g. FP"
                  errorMessage={validationErrors.Misc_Abbr}
                  className={fieldCls}
                />
              </>
            )}
          </div>
        </div>

        {/* Section 2 */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
            <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-600 text-xs flex items-center justify-center">
              2
            </span>
            <span>Attendance credit values</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Eselect
              title="Present Value (Gives attendance on approval: 1.0 = Full Day, 0.5 = Half Day, 0 = No Present)"
              name="Misc_Dtl1"
              option={PresentValueOptions}
              initialValue={formData.Misc_Dtl1}
              handleInputChange={handleInputChange}
              className={fieldCls}
            />
            <Eselect
              title="Absent Value (Marks employee as absent: 1.0 = Full Day, 0.5 = Half Day, 0 = Not Absent)"
              name="Misc_Dtl2"
              option={AbsentValueOptions}
              initialValue={formData.Misc_Dtl2}
              handleInputChange={handleInputChange}
              className={fieldCls}
            />
            <Einput
              title={
                policyType === "Leave"
                  ? "Monthly Leave Limit (How much leave take in Current month)"
                  : "Monthly Mispunch Limit (How many times allowed in 1 month)"
              }
              type="number"
              name="Misc_Num1"
              value={formData.Misc_Num1}
              handleInputChange={handleInputChange}
              placeholder="Max count per month"
              className={fieldCls}
            />
          </div>
          {policyType === "Leave" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Eselect
                  title="Leave Value (ERP) (Deducts leave from balance: 1.0 = Full Day, 0.5 = Half Day)"
                  redlabel="*"
                  name="Misc_Dtl3"
                  option={LeaveValueOptions}
                  initialValue={formData.Misc_Dtl3}
                  handleInputChange={handleInputChange}
                  className={fieldCls}
                />
                {validationErrors.Misc_Dtl3 && (
                  <p className="text-rose-500 text-xs mt-1">
                    {validationErrors.Misc_Dtl3}
                  </p>
                )}
              </div>
              <Eselect
                title="Leave Value (Cloud) (Deducts leave from balance 1.0 = Full Day, 0.5 = Half Day)"
                name="Misc_Num2"
                option={LeaveValueOptions}
                initialValue={formData.Misc_Num2}
                handleInputChange={handleInputChange}
                className={fieldCls}
              />
            </div>
          )}
        </div>

        {/* Section 3 */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
            <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-600 text-xs flex items-center justify-center">
              3
            </span>
            <span>Window, constraints & access</span>
          </div>

          {policyType === "Leave" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Eselect
                  title="Leave / Assessable Type (Salary type: Full Day Paid, Half Day Paid, or No Pay)"
                  redlabel="*"
                  name="Assessable_Column"
                  option={ASSESSABLE_TYPE_OPTIONS}
                  initialValue={formData.Assessable_Column}
                  handleInputChange={handleAssessableTypeChange}
                  className={fieldCls}
                />
                {validationErrors.Assessable_Column && (
                  <p className="text-rose-500 text-xs mt-1">
                    {validationErrors.Assessable_Column}
                  </p>
                )}
              </div>
              <div>
                <Eselect
                  title="Minimum Value (its use for Half day leaves for ex:(1=only assessable for fullday leave,0.5=assessable for both))"
                  redlabel="*"
                  name="MIN_VALUE"
                  option={MIN_BALANCE_OPTIONS}
                  initialValue={formData.MIN_VALUE}
                  handleInputChange={handleInputChange}
                  className={fieldCls}
                />
                {validationErrors.MIN_VALUE && (
                  <p className="text-rose-500 text-xs mt-1">
                    {validationErrors.MIN_VALUE}
                  </p>
                )}
              </div>
              <Einput
                title="Continuous Max Days (Max number of leave days that can be taken together)"
                redlabel="*"
                type="number"
                name="Continuous_Max"
                value={formData.Continuous_Max}
                handleInputChange={handleInputChange}
                errorMessage={validationErrors.Continuous_Max}
                className={fieldCls}
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Einput
              title={
                policyType === "Leave"
                  ? "Days Front (CC_Group) (Days in advance to apply for leave)"
                  : "Days Front (CC_Group) (How many days in advance employee can apply for mispunch)"
              }
              type="number"
              name="CC_Group"
              value={formData.CC_Group}
              handleInputChange={handleInputChange}
              errorMessage={validationErrors.CC_Group}
              className={fieldCls}
            />
            <Einput
              title={
                policyType === "Leave"
                  ? "Days Back (CC_Ledg) (How many past days an employee can apply for leave)"
                  : "Days Back (CC_Ledg) (How many past days an employee can apply for mispunch after taking it)"
              }
              type="number"
              name="CC_Ledg"
              value={formData.CC_Ledg}
              handleInputChange={handleInputChange}
              errorMessage={validationErrors.CC_Ledg}
              className={fieldCls}
            />
            <Eselect
              title={
                policyType === "Leave"
                  ? "Back Date Rule (Allow or Block applying for past dates)"
                  : "Back Date Rule (Allow or Block mispunch for past dates)"
              }
              redlabel="*"
              name="dis_back_date"
              option={BACK_DATE_OPTIONS}
              initialValue={formData.dis_back_date}
              handleInputChange={handleInputChange}
              className={fieldCls}
            />
            <div>
              <Eselect
                title="Policy Type (Select who can access this policy: User & HR or HR only)"
                redlabel="*"
                name="Policy_type"
                option={APP_TYPE_OPTIONS}
                initialValue={formData.Policy_type}
                handleInputChange={handleInputChange}
                className={fieldCls}
              />
              {validationErrors.Policy_type && (
                <p className="text-rose-500 text-xs mt-1">
                  {validationErrors.Policy_type}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {policyType === "Leave" && (
              <Eselect
                title="Carry Forward (1 = Add remaining leave to next month, NULL = Do not add)"
                redlabel="*"
                name="is_carry"
                option={CARRY_FORWARD_OPTIONS}
                initialValue={formData.is_carry}
                handleInputChange={handleInputChange}
                className={fieldCls}
              />
            )}
            <Eselect
              title="Auto Approve (0 = False, 1 = True)"
              name="auto_approve"
              option={AUTO_APPROVE_OPTIONS}
              initialValue={formData.auto_approve}
              handleInputChange={handleInputChange}
              className={fieldCls}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <AButton
            type="button"
            size="lg"
            variant="outline"
            onClick={handleReset}
            disabled={isSaving || isUpdating}
          >
            <RefreshCw className="w-4 h-4" />
            {editingMiscCode ? "Cancel Edit" : "Reset"}
          </AButton>
          <AButton
            type="button"
            size="lg"
            variant="primary"
            onClick={handleSave}
            disabled={isSaving || isUpdating}
          >
            {isSaving ? "Saving..." : "Save"}
          </AButton>
          <AButton
            type="button"
            variant="primary"
            size="lg"
            onClick={handleUpdate}
            disabled={isSaving || isUpdating || !isPolicyInTable}
          >
            {isUpdating ? "Updating..." : "Update"}
          </AButton>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {policyType === "Leave"
              ? `Leave policies master · ${displayedPolicies.length}`
              : `Mispunch reasons master · ${displayedPolicies.length}`}
          </span>
        </div>

        <ServiceTablePagination
          columns={tableColumns}
          data={displayedPolicies}
          onRowDoubleClick={handleRowDoubleClick}
          filterPosition="FilterData"
          numericFilterColumns={[]}
        />
      </div>

      {/* Guide (?) Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 w-full max-w-4xl max-h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  Policy Fields & Rules Explanation Guide
                </h3>
                <p className="text-md text-slate-500">
                  Simple explanation of every field and how it works
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-3 border-b border-slate-200 dark:border-slate-800">
              <div className="relative">
                <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search any field name..."
                  value={helpSearch}
                  onChange={(e) => setHelpSearch(e.target.value)}
                  className="w-full h-11 pl-9 pr-9 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm text-slate-700 dark:text-slate-300">
              {FIELD_GUIDE_SECTIONS.map((section) => {
                const q = helpSearch.trim().toLowerCase();
                const items = section.items.filter(
                  (item) =>
                    !q ||
                    item.title.toLowerCase().includes(q) ||
                    item.keywords.toLowerCase().includes(q) ||
                    section.title.toLowerCase().includes(q)
                );
                if (items.length === 0) return null;
                const IconComponent = section.icon;
                return (
                  <div key={section.id} className="space-y-3">
                    <h4 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                      <IconComponent className="h-4 w-4 text-indigo-600" />
                      <span>{section.title}</span>
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {items.map((item, idx) => (
                        <div
                          key={idx}
                          className={`p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 ${
                            item.colSpan ? "md:col-span-2 lg:col-span-3" : ""
                          }`}
                        >
                          <span className="font-bold text-indigo-700 dark:text-indigo-300 block text-md mb-1">
                            • {item.title}
                          </span>
                          <div className="text-md leading-relaxed">{item.content}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <AButton
                type="button"
                variant="primary"
                onClick={() => setIsHelpOpen(false)}
              >
                Got it
              </AButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

