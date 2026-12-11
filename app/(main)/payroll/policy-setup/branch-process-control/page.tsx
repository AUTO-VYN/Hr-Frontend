"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  PlayCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  User,
  X,
  Calculator,
  Coins,
  FileSpreadsheet,
  CalendarDays,
} from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import { StatCard } from "@/components/Templates/card";
import HashloaderComponent from "@/components/Templates/hashloader";

type ProcessDetails = {
  isCompleted?: boolean;
  lockDate?: string | null;
  completionDate?: string | null;
  completedBy?: string | null;
};

type LocStatus = {
  attendanceCalculated?: boolean;
  attendanceLocked?: boolean;
  salaryRunDone?: boolean;
  salaryLocked?: boolean;

  atnPendingCount?: number;
  slryPendingCount?: number;
  hasAtnData?: boolean;
  hasSlryData?: boolean;
  canShowAttendanceReport?: boolean;
  canShowSalaryReport?: boolean;

  attendanceCalcDetails?: ProcessDetails;
  attendanceLockDetails?: ProcessDetails;
  salaryRunDetails?: ProcessDetails;
  salaryLockDetails?: ProcessDetails;
};

type StageKey = "attendanceCalc" | "attendanceLock" | "salaryRun" | "salaryLock";
type RowLoading = Partial<Record<StageKey, boolean>>;
type StatusFilter = "all" | "complete" | "progress" | "notstarted";

export default function BranchProcessControl() {
  const user: any = useCurrentUser();

  const compCode = user?.Comp_Code || user?.compcode || user?.CompCode || "";
  const empCode = user?.EMPCODE ?? user?.empcode ?? user?.emp_code ?? "";
  const userName = user?.name || user?.username || "";

  const [isBootLoading, setIsBootLoading] = useState(false);
  const [isBulkLoading, setIsBulkLoading] = useState(false);
  const [rowLoading, setRowLoading] = useState<Record<number, RowLoading>>({});

  const [formData, setFormData] = useState<{
    Month: string;
    Year: string;
  }>({
    Month: String(new Date().getMonth() + 1),
    Year: String(new Date().getFullYear()),
  });

  const [locationData, setLocationData] = useState<any[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<number[]>([]);
  const [statusMap, setStatusMap] = useState<Record<number, LocStatus>>({});
  const [downloadingReport, setDownloadingReport] = useState<Record<string, boolean>>({});

  const [showLockModal, setShowLockModal] = useState(false);
  const [lockDate, setLockDate] = useState("");
  const [currentProcessType, setCurrentProcessType] = useState<
    "" | "all" | "lock" | "salaryLock"
  >("");
  const [pendingLocationId, setPendingLocationId] = useState<number | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>("all");

  const branchListRef = useRef<HTMLDivElement>(null);

  const handleKpiFilterClick = (filter: StatusFilter) => {
    setStatusFilter((prev) => (filter !== "all" && prev === filter ? "all" : filter));
    setTimeout(() => {
      branchListRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const branchOptions = useMemo(() => {
    const list = [{ label: "All branches", value: "all" }];
    locationData.forEach((loc) => {
      list.push({
        label: `${loc.label} (#${loc.value})`,
        value: String(loc.value),
      });
    });
    return list;
  }, [locationData]);

  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    label: new Date(2000, i, 1).toLocaleString("en-US", { month: "long" }),
    value: (i + 1).toString(),
  }));

  const currentYear = new Date().getFullYear();
  const getYearOptions = Array.from({ length: 2 }, (_, i) => {
    const year = currentYear - i;
    return { label: String(year), value: String(year) };
  });

  const STAGES: {
    key: StageKey;
    label: string;
    short: string;
    stepNum: number;
    icon: any;
  }[] = [
    {
      key: "attendanceCalc",
      label: "Calculate attendance",
      short: "Calculate attendance",
      stepNum: 1,
      icon: Calculator,
    },
    {
      key: "attendanceLock",
      label: "Lock attendance",
      short: "Lock attendance",
      stepNum: 2,
      icon: Lock,
    },
    {
      key: "salaryRun",
      label: "Run salary",
      short: "Run salary",
      stepNum: 3,
      icon: Coins,
    },
    {
      key: "salaryLock",
      label: "Lock salary",
      short: "Lock salary",
      stepNum: 4,
      icon: ShieldCheck,
    },
  ];

  function showToast(
    message: string,
    type: "success" | "error" | "warning" | "info"
  ) {
    Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 4000,
      timerProgressBar: true,
    }).fire({ icon: type, title: message });
  }

  const setRowStage = (locId: number, stage: StageKey, value: boolean) => {
    setRowLoading((prev) => ({ ...prev, [locId]: { ...prev[locId], [stage]: value } }));
  };

  const isAnyRowBusy = (locId: number) =>
    Object.values(rowLoading[locId] || {}).some(Boolean);

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const formatDateToDDMMYY = (dateStr: string | null | undefined): string => {
    if (!dateStr) return "";
    try {
      const str = String(dateStr).trim();
      const match = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (match) {
        const [, year, month, day] = match;
        return `${day.padStart(2, "0")}/${month.padStart(2, "0")}/${year.slice(-2)}`;
      }
      const d = new Date(str);
      if (isNaN(d.getTime())) return str;
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = String(d.getFullYear()).slice(-2);
      return `${day}/${month}/${year}`;
    } catch {
      return String(dateStr);
    }
  };

  const updateProcessCompletion = async (
    locations: number[],
    processType: string,
    isCompleted: boolean,
    lockDateVal?: string | null,
    remarks?: string
  ) => {
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/updateProcessCompletion`,
        {
          locations,
          Month: formData.Month,
          Year: formData.Year,
          Process_Type: processType,
          Is_Completed: isCompleted,
          Lock_Date: lockDateVal || null,
          Remarks: remarks || `${processType} completed successfully`,
          EMPCODE: empCode,
          compCode,
        },
        { headers: { compcode: compCode, name: userName } }
      );
    } catch (error) {
      console.error("Error updating process completion:", error);
    }
  };

  const fetchLocations = async () => {
    if (!formData.Month || !formData.Year) return;
    if (!compCode || !empCode) return;

    setIsBootLoading(true);
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/getLocationsWithProcessStatus`,
        {
          Month: formData.Month,
          Year: formData.Year,
          EMPCODE: empCode,
          compCode,
        },
        { headers: { compcode: compCode, name: userName } }
      );

      if (!res.data?.success || !Array.isArray(res.data?.data)) {
        throw new Error(res.data?.message || "Invalid locations API response");
      }

      const locations = res.data.data;

      const formattedLocations = locations.map((loc: any) => ({
        id: loc.id,
        value: Number(loc.id),
        label: loc.name || `Branch - ${loc.id}`,
        name: loc.name || "",
        Join_Date: loc.joinDate ?? null,
        processes: loc.processes ?? {},
      }));

      const newStatusMap: Record<number, LocStatus> = {};
      locations.forEach((loc: any) => {
        const id = Number(loc.id);
        const processes = loc.processes ?? {};
        const atnPending =
          loc.atnPendingCount ?? processes.attendanceCalc?.pendingCount ?? 0;
        const slryPending =
          loc.slryPendingCount ?? processes.salaryRun?.pendingCount ?? 0;
        const isAtnDone =
          processes.attendanceCalc?.isCompleted === true ||
          Boolean(processes.attendanceCalc?.completionDate);
        const isSlryDone =
          processes.salaryRun?.isCompleted === true ||
          Boolean(processes.salaryRun?.completionDate);

        newStatusMap[id] = {
          attendanceCalculated: processes.attendanceCalc?.isCompleted === true,
          attendanceLocked: processes.attendanceLock?.isCompleted === true,
          salaryRunDone: processes.salaryRun?.isCompleted === true,
          salaryLocked: processes.salaryLock?.isCompleted === true,
          atnPendingCount: atnPending,
          slryPendingCount: slryPending,
          hasAtnData: atnPending > 0,
          hasSlryData: slryPending > 0,
          canShowAttendanceReport: isAtnDone && atnPending === 0,
          canShowSalaryReport: isSlryDone && slryPending === 0,
          attendanceCalcDetails: processes.attendanceCalc ?? {},
          attendanceLockDetails: processes.attendanceLock ?? {},
          salaryRunDetails: processes.salaryRun ?? {},
          salaryLockDetails: processes.salaryLock ?? {},
        };
      });

      setLocationData(formattedLocations);
      setStatusMap(newStatusMap);
      setSelectedLocations([]);
    } catch (error: any) {
      console.error(
        "Error fetching locations:",
        error.response?.data || error.message || error
      );
      showToast("Couldn't load branches. Please try again.", "error");
    } finally {
      setIsBootLoading(false);
    }
  };

  useEffect(() => {
    if (formData.Month && formData.Year && compCode && empCode) {
      fetchLocations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.branch, compCode, empCode, formData.Month, formData.Year]);

  const handleCheckboxChange = (value: number) => {
    setSelectedLocations((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const completedStageCount = (st: LocStatus) =>
    [
      st.attendanceCalculated,
      st.attendanceLocked,
      st.salaryRunDone,
      st.salaryLocked,
    ].filter(Boolean).length;

  const stats = useMemo(() => {
    let complete = 0;
    let inProgress = 0;
    let notStarted = 0;
    let totalStepsDone = 0;
    let stage1Done = 0;
    let stage2Done = 0;
    let stage3Done = 0;
    let stage4Done = 0;

    locationData.forEach((loc) => {
      const st = statusMap[loc.value] || {};
      if (st.attendanceCalculated) stage1Done++;
      if (st.attendanceLocked) stage2Done++;
      if (st.salaryRunDone) stage3Done++;
      if (st.salaryLocked) stage4Done++;

      const c = completedStageCount(st);
      totalStepsDone += c;
      if (c === 4) complete++;
      else if (c === 0) notStarted++;
      else inProgress++;
    });

    const totalStepsPossible = locationData.length * 4;
    const overallProgressPercent =
      totalStepsPossible > 0
        ? Math.round((totalStepsDone / totalStepsPossible) * 100)
        : 0;

    return {
      total: locationData.length,
      complete,
      inProgress,
      notStarted,
      totalStepsDone,
      totalStepsPossible,
      overallProgressPercent,
      stageCounts: {
        attendanceCalc: stage1Done,
        attendanceLock: stage2Done,
        salaryRun: stage3Done,
        salaryLock: stage4Done,
      },
    };
  }, [locationData, statusMap]);

  const filteredLocations = useMemo(() => {
    const rawQuery = searchQuery.trim().toLowerCase();
    const tokens = rawQuery.split(/\s+/).filter(Boolean);

    return locationData.filter((loc) => {
      if (selectedBranchFilter && selectedBranchFilter !== "all") {
        if (
          String(loc.value) !== selectedBranchFilter &&
          String(loc.id) !== selectedBranchFilter
        ) {
          return false;
        }
      }

      if (tokens.length > 0) {
        const idStr = String(loc.value ?? loc.id ?? "").toLowerCase();
        const labelStr = String(loc.label ?? "").toLowerCase();
        const nameStr = String(loc.name ?? "").toLowerCase();
        const combined = `${labelStr} ${nameStr} ${idStr} #${idStr} branch ${idStr} branch-${idStr}`;

        const matchesAll = tokens.every((token) => {
          const tClean = token.replace(/^#/, "");
          return combined.includes(token) || (tClean && combined.includes(tClean));
        });
        if (!matchesAll) return false;
      }

      const c = completedStageCount(statusMap[loc.value] || {});
      if (statusFilter === "complete" && c !== 4) return false;
      if (statusFilter === "notstarted" && c !== 0) return false;
      if (statusFilter === "progress" && (c === 0 || c === 4)) return false;
      return true;
    });
  }, [locationData, statusMap, searchQuery, statusFilter, selectedBranchFilter]);

  const handleSelectAllFiltered = () => {
    const filteredIds = filteredLocations.map((l) => l.value);
    const allSelected =
      filteredIds.length > 0 &&
      filteredIds.every((id) => selectedLocations.includes(id));
    if (allSelected) {
      setSelectedLocations((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedLocations((prev) => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const processAllSelected = async () => {
    if (selectedLocations.length === 0) {
      showToast("Select at least one branch first", "warning");
      return;
    }
    if (!formData.Month || !formData.Year) {
      showToast("Select a month and year first", "warning");
      return;
    }

    let needsLockDate = false;
    for (const locId of selectedLocations) {
      const st = statusMap[locId] || {};
      if (
        (st.attendanceCalculated && !st.attendanceLocked) ||
        (st.salaryRunDone && !st.salaryLocked)
      ) {
        needsLockDate = true;
        break;
      }
    }

    if (needsLockDate) {
      setCurrentProcessType("all");
      setShowLockModal(true);
      return;
    }

    await executeAllProcesses(null);
  };

  const executeAllProcesses = async (lockDateArg: string | null) => {
    setIsBulkLoading(true);
    const results = {
      attendanceCalc: { success: [] as string[], failed: [] as string[] },
      attendanceLock: { success: [] as string[], failed: [] as string[] },
      salaryRun: { success: [] as string[], failed: [] as string[] },
      salaryLock: { success: [] as string[], failed: [] as string[] },
    };

    try {
      for (const locId of selectedLocations) {
        const st = statusMap[locId] || {};
        const locName =
          locationData.find((l) => l.value === locId)?.label || String(locId);

        if (!st.attendanceCalculated) {
          try {
            const response = await axios.post(
              `${process.env.NEXT_PUBLIC_URL}/ars/Emp_AtnrunByLocation`,
              {
                MONTH: formData.Month,
                YEAR: formData.Year,
                locations: [locId],
              },
              { headers: { compcode: compCode, name: userName } }
            );
            if (!response.data?.success) {
              throw new Error(response.data?.message || "Attendance calculation failed");
            }
            const atnWarning = response.data?.warning;
            const hasLockedAtn = (response.data?.lockedLocations?.length ?? 0) > 0;
            if (hasLockedAtn || atnWarning) {
              results.attendanceCalc.failed.push(
                `${locName} (${atnWarning || "Locked due to recent join date"})`
              );
            } else {
              results.attendanceCalc.success.push(locName);
              await updateProcessCompletion(
                [locId],
                "ATTENDANCE_CALC",
                true,
                null,
                "Attendance calculation completed"
              );
            }
          } catch (error) {
            console.error(`Attendance calculation failed for ${locName}:`, error);
            results.attendanceCalc.failed.push(locName);
          }
        }

        if (st.attendanceCalculated && !st.attendanceLocked) {
          try {
            const dateToUse = lockDateArg || new Date().toISOString().slice(0, 10);
            await axios.post(
              `${process.env.NEXT_PUBLIC_URL}/ars/UpdateAttendanseByLocation`,
              {
                regionCode: locId,
                joinDate: dateToUse,
                selectedLocations: [locId],
                Month: formData.Month,
                Year: formData.Year,
              },
              { headers: { compcode: compCode, name: userName } }
            );
            results.attendanceLock.success.push(locName);
            await updateProcessCompletion(
              [locId],
              "ATTENDANCE_LOCK",
              true,
              dateToUse,
              "Attendance lock completed"
            );
          } catch {
            results.attendanceLock.failed.push(locName);
          }
        }

        if (st.attendanceLocked && !st.salaryRunDone) {
          try {
            const response = await axios.post(
              `${process.env.NEXT_PUBLIC_URL}/SalaryLock/emp_slryrun_byLoction`,
              {
                MONTH: formData.Month,
                YEAR: formData.Year,
                locations: [locId],
              },
              { headers: { compcode: compCode, name: userName } }
            );
            if (!response.data?.success) {
              throw new Error(response.data?.message || "Salary run failed");
            }
            const slryWarning = response.data?.warning;
            const hasLockedSlry = (response.data?.lockedLocations?.length ?? 0) > 0;
            if (hasLockedSlry || slryWarning) {
              results.salaryRun.failed.push(
                `${locName} (${slryWarning || "Salary month locked"})`
              );
            } else {
              results.salaryRun.success.push(locName);
              await updateProcessCompletion(
                [locId],
                "SALARY_RUN",
                true,
                null,
                "Salary run completed"
              );
            }
          } catch (error) {
            console.error(`Salary run failed for ${locName}:`, error);
            results.salaryRun.failed.push(locName);
          }
        }

        if (st.salaryRunDone && !st.salaryLocked) {
          try {
            const dateToUse = lockDateArg || new Date().toISOString().slice(0, 10);
            await axios.post(
              `${process.env.NEXT_PUBLIC_URL}/SalaryLock/updateLocationDate`,
              {
                regionCode: locId,
                joinDate: dateToUse,
                selectedLocations: [locId],
                Month: formData.Month,
                Year: formData.Year,
              },
              { headers: { compcode: compCode, name: userName } }
            );
            results.salaryLock.success.push(locName);
            await updateProcessCompletion(
              [locId],
              "SALARY_LOCK",
              true,
              dateToUse,
              "Salary lock completed"
            );
          } catch {
            results.salaryLock.failed.push(locName);
          }
        }
      }

      showProcessSummary(results);
      setSelectedLocations([]);
      await fetchLocations();
    } catch (error) {
      console.error(error);
      showToast("Something went wrong while processing branches", "error");
    } finally {
      setIsBulkLoading(false);
    }
  };

  const showProcessSummary = (results: any) => {
    const stageLabels: Record<string, string> = {
      attendanceCalc: "Attendance Calculation",
      attendanceLock: "Attendance Lock",
      salaryRun: "Salary Run",
      salaryLock: "Salary Lock",
    };

    let html = "";
    (Object.keys(results) as Array<keyof typeof results>).forEach((key) => {
      const { success, failed } = results[key];
      if (success.length === 0 && failed.length === 0) return;
      html += `<div style="text-align:left;margin-bottom:14px;background:#f8fafc;padding:12px 16px;border-radius:12px;border-left:5px solid #4338CA;">
        <div style="font-weight:800;font-size:15px;margin-bottom:6px;color:#1e293b;">${stageLabels[key]}</div>`;
      if (success.length > 0) {
        html += `<div style="color:#16a34a;font-size:13px;font-weight:600;line-height:1.6;">✓ Successful: ${success.join(", ")}</div>`;
      }
      if (failed.length > 0) {
        html += `<div style="color:#dc2626;font-size:13px;font-weight:600;line-height:1.6;">✕ Failed: ${failed.join(", ")}</div>`;
      }
      html += `</div>`;
    });

    if (!html) {
      html = `<div style="font-size:14px;color:#64748b;padding:14px;">All selected branches are already up to date.</div>`;
    }

    Swal.fire({
      title: "Batch Execution Summary",
      html,
      icon: "info",
      confirmButtonText: "Done",
      confirmButtonColor: "#4338CA",
    });
  };

  const handleAttendanceReRun = async (locId: number) => {
    if (!formData.Month || !formData.Year) {
      showToast("Select a month and year first", "warning");
      return;
    }
    setRowStage(locId, "attendanceCalc", true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/ars/Emp_AtnrunByLocation`,
        {
          MONTH: formData.Month,
          YEAR: formData.Year,
          locations: [locId],
        },
        { headers: { compcode: compCode, name: userName } }
      );
      if (!response.data?.success) {
        throw new Error(response.data?.message || "Attendance calculation failed");
      }
      const warningMsg = response.data?.warning;
      const responseMsg = response.data?.message;
      const lockedList = response.data?.lockedLocations || [];
      if (lockedList.length > 0 || warningMsg) {
        const fullMsg = [warningMsg, responseMsg].filter(Boolean).join(" — ");
        showToast(fullMsg || "Location has been locked due to recent join date.", "warning");
      } else {
        await updateProcessCompletion(
          [locId],
          "ATTENDANCE_CALC",
          true,
          null,
          "Attendance calculation completed"
        );
        showToast(responseMsg || "Attendance calculated successfully", "success");
      }
      await fetchLocations();
    } catch (error: any) {
      console.error(error);
      showToast(error?.response?.data?.message || "Attendance calculation failed", "error");
    } finally {
      setRowStage(locId, "attendanceCalc", false);
    }
  };

  const handleAttendanceLock = (locId: number) => {
    if (!formData.Month || !formData.Year) {
      showToast("Select a month and year first", "warning");
      return;
    }
    setPendingLocationId(locId);
    setCurrentProcessType("lock");
    setShowLockModal(true);
  };

  const handleLockConfirmForSingle = async () => {
    if (!lockDate) {
      showToast("Pick a lock date first", "warning");
      return;
    }
    const locId = pendingLocationId;
    if (locId == null) return;

    setShowLockModal(false);
    setRowStage(locId, "attendanceLock", true);
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/ars/UpdateAttendanseByLocation`,
        {
          regionCode: locId,
          joinDate: lockDate,
          selectedLocations: [locId],
          Month: formData.Month,
          Year: formData.Year,
        },
        { headers: { compcode: compCode, name: userName } }
      );
      await updateProcessCompletion(
        [locId],
        "ATTENDANCE_LOCK",
        true,
        lockDate,
        "Attendance lock completed"
      );
      showToast("Attendance locked successfully", "success");
      await fetchLocations();
    } catch (error: any) {
      console.error(error);
      showToast(error?.response?.data?.message || "Couldn't lock attendance", "error");
    } finally {
      setRowStage(locId, "attendanceLock", false);
      setPendingLocationId(null);
      setLockDate("");
    }
  };

  const handleSalaryRun = async (locId: number) => {
    if (!formData.Month || !formData.Year) {
      showToast("Select a month and year first", "warning");
      return;
    }
    setRowStage(locId, "salaryRun", true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/SalaryLock/emp_slryrun_byLoction`,
        {
          MONTH: formData.Month,
          YEAR: formData.Year,
          locations: [locId],
        },
        { headers: { compcode: compCode, name: userName } }
      );
      if (!response.data?.success) {
        throw new Error(response.data?.message || "Salary run failed");
      }
      const warningMsg = response.data?.warning;
      const responseMsg = response.data?.message;
      const lockedList = response.data?.lockedLocations || [];
      if (lockedList.length > 0 || warningMsg) {
        const fullMsg = [warningMsg, responseMsg].filter(Boolean).join(" — ");
        showToast(fullMsg || "Salary is locked for this location.", "warning");
      } else {
        await updateProcessCompletion(
          [locId],
          "SALARY_RUN",
          true,
          null,
          "Salary run completed"
        );
        showToast(responseMsg || "Salary run completed successfully", "success");
      }
      await fetchLocations();
    } catch (error: any) {
      console.error("Salary run failed:", error);
      showToast(
        error?.response?.data?.message || error?.message || "Salary run failed",
        "error"
      );
    } finally {
      setRowStage(locId, "salaryRun", false);
    }
  };

  const handleSalaryLock = (locId: number) => {
    if (!formData.Month || !formData.Year) {
      showToast("Select a month and year first", "warning");
      return;
    }
    setPendingLocationId(locId);
    setCurrentProcessType("salaryLock");
    setShowLockModal(true);
  };

  const handleSalaryLockConfirm = async () => {
    if (!lockDate) {
      showToast("Pick a lock date first", "warning");
      return;
    }
    const locId = pendingLocationId;
    if (locId == null) return;

    setShowLockModal(false);
    setRowStage(locId, "salaryLock", true);
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/SalaryLock/updateLocationDate`,
        {
          regionCode: locId,
          joinDate: lockDate,
          selectedLocations: [locId],
          Month: formData.Month,
          Year: formData.Year,
        },
        { headers: { compcode: compCode, name: userName } }
      );
      await updateProcessCompletion(
        [locId],
        "SALARY_LOCK",
        true,
        lockDate,
        "Salary lock completed"
      );
      showToast("Salary locked successfully", "success");
      await fetchLocations();
    } catch (error: any) {
      console.error(error);
      showToast(error?.response?.data?.message || "Couldn't lock salary", "error");
    } finally {
      setRowStage(locId, "salaryLock", false);
      setPendingLocationId(null);
      setLockDate("");
    }
  };

  const getMonthDateRange = (monthStr: string, yearStr: string) => {
    const m = parseInt(monthStr, 10);
    const y = parseInt(yearStr, 10);
    const start = `${y}-${String(m).padStart(2, "0")}-01`;
    const lastDay = new Date(y, m, 0).getDate();
    const end = `${y}-${String(m).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    return { dateFrom: start, dateto: end };
  };

  const downloadAttendanceReport = async (locId: number, locName: string) => {
    if (!formData.Month || !formData.Year) {
      showToast("Select a month and year first", "warning");
      return;
    }
    const key = `atn-${locId}`;
    setDownloadingReport((prev) => ({ ...prev, [key]: true }));
    try {
      const { dateFrom, dateto } = getMonthDateRange(formData.Month, formData.Year);
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/hrmsreport/attendanceReport?compcode=${compCode}`,
        { dateFrom, dateto, location: locId, user_location: 1, reporttype: 1 },
        { headers: { compcode: compCode, name: userName }, responseType: "blob" }
      );
      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `Attendance_Report_${locName.replace(/\s+/g, "_")}_${formData.Month}_${formData.Year}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      showToast(`Attendance report downloaded for ${locName}`, "success");
    } catch (error) {
      console.error("Error downloading attendance report:", error);
      showToast("Failed to download attendance report.", "error");
    } finally {
      setDownloadingReport((prev) => ({ ...prev, [key]: false }));
    }
  };

  const downloadSalaryReport = async (locId: number, locName: string) => {
    if (!formData.Month || !formData.Year) {
      showToast("Select a month and year first", "warning");
      return;
    }
    const key = `slry-${locId}`;
    setDownloadingReport((prev) => ({ ...prev, [key]: true }));
    try {
      const { dateFrom, dateto } = getMonthDateRange(formData.Month, formData.Year);
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/hrmsreport/SalaryReport?compcode=${compCode}`,
        { dateFrom, dateto, location: locId, user_location: 1 },
        { headers: { compcode: compCode, name: userName }, responseType: "blob" }
      );
      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `Salary_Report_${locName.replace(/\s+/g, "_")}_${formData.Month}_${formData.Year}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      showToast(`Salary report downloaded for ${locName}`, "success");
    } catch (error) {
      console.error("Error downloading salary report:", error);
      showToast("Failed to download salary report.", "error");
    } finally {
      setDownloadingReport((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handleLockDateConfirm = () => {
    if (!lockDate) {
      showToast("Pick a lock date first", "warning");
      return;
    }
    setShowLockModal(false);
    executeAllProcesses(lockDate);
  };

  const closeLockModal = () => {
    setShowLockModal(false);
    setLockDate("");
    setPendingLocationId(null);
    setCurrentProcessType("");
  };

  const selectedMonthLabel =
    monthOptions.find((m) => m.value === formData.Month)?.label || "";

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0B1220] p-4 md:p-6 pb-20">
      {isBootLoading && <HashloaderComponent />}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Branch process control
          </h1>
          <p className="text-md text-slate-500 dark:text-slate-400 mt-1">
            The 4-step monthly closing for every branch: calculate and lock attendance, then run and lock salary.
          </p>
        </div>
       
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <Eselect
            title="Month"
            name="Month"
            option={monthOptions}
            initialValue={formData.Month}
            handleInputChange={handleInputChange}
            className="!h-12 rounded-lg"
          />
          <Eselect
            title="Year"
            name="Year"
            option={getYearOptions}
            initialValue={formData.Year}
            handleInputChange={handleInputChange}
            className="!h-12 rounded-lg"
          />
          <Eselect
            title="Branch"
            name="BranchFilter"
            option={branchOptions}
            initialValue={selectedBranchFilter}
            handleInputChange={(_n: string, val: string) =>
              setSelectedBranchFilter(val || "all")
              
            }
            className="!h-12 rounded-lg"
          />
          <Einput
            title="Search branch"
            type="text"
            name="searchQuery"
            value={searchQuery}
            handleInputChange={(_n: string, v: string) => setSearchQuery(v)}
            placeholder="Branch name or ID..."
            className="!h-12 rounded-lg"
          />
        </div>
      </div>

      {/* 4 KPI StatCards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total branches"
          count={stats.total}
          subtitle="Configured in system"
          uppercase={false}
          iconBox={false}
          isActive={statusFilter === "all"}
          onClick={() => handleKpiFilterClick("all")}
          icon={<span className="inline-block w-3 h-3 rounded-full bg-indigo-500" />}
          titleClassName="!text-lg !font-medium !text-slate-500 dark:!text-slate-400"
          countClassName="!text-2xl !font-bold !text-slate-900 dark:!text-white !mt-1"
          className="!bg-white dark:!bg-slate-900 !border-slate-200 dark:!border-slate-700 !py-3 !px-4 !min-h-0 cursor-pointer"
        />
        <StatCard
          title="Fully completed"
          count={stats.complete}
          subtitle={`${stats.total ? Math.round((stats.complete / stats.total) * 100) : 0}% of branches`}
          uppercase={false}
          iconBox={false}
          isActive={statusFilter === "complete"}
          onClick={() => handleKpiFilterClick("complete")}
          icon={<span className="inline-block w-3 h-3 rounded-full bg-emerald-500" />}
          titleClassName="!text-lg !font-medium !text-slate-500 dark:!text-slate-400"
          countClassName="!text-2xl !font-bold !text-slate-900 dark:!text-white !mt-1"
          className="!bg-white dark:!bg-slate-900 !border-slate-200 dark:!border-slate-700 !py-3 !px-4 !min-h-0 cursor-pointer"
        />
        <StatCard
          title="In progress"
          count={stats.inProgress}
          subtitle="Pipeline running"
          uppercase={false}
          iconBox={false}
          isActive={statusFilter === "progress"}
          onClick={() => handleKpiFilterClick("progress")}
          icon={<span className="inline-block w-3 h-3 rounded-full bg-yellow-600" />}
          titleClassName="!text-lg !font-medium !text-slate-500 dark:!text-slate-400"
          countClassName="!text-2xl !font-bold !text-slate-900 dark:!text-white !mt-1"
          className="!bg-white dark:!bg-slate-900 !border-slate-200 dark:!border-slate-700 !py-3 !px-4 !min-h-0 cursor-pointer"
        />
        <StatCard
          title="Not started"
          count={stats.notStarted}
          subtitle="Waiting for step 1"
          uppercase={false}
          iconBox={false}
          isActive={statusFilter === "notstarted"}
          onClick={() => handleKpiFilterClick("notstarted")}
          icon={<span className="inline-block w- h-3 rounded-full bg-rose-500" />}
          titleClassName="!text-lg !font-medium !text-slate-500 dark:!text-slate-400"
          countClassName="!text-2xl !font-bold !text-slate-900 dark:!text-white !mt-1"
          className="!bg-white dark:!bg-slate-900 !border-slate-200 dark:!border-slate-700 !py-3 !px-4 !min-h-0 cursor-pointer"
        />
      </div>

      {/* Monthly Closing Progress */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-5 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <span className="text-md font-bold text-slate-800 dark:text-white">
            Monthly closing progress · {selectedMonthLabel} {formData.Year} ·{" "}
            {stats.totalStepsDone} of {stats.totalStepsPossible} steps done
          </span>
          <span className="text-md font-bold text-indigo-600 dark:text-indigo-400">
            {stats.overallProgressPercent}%
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${stats.overallProgressPercent}%` }}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          {STAGES.map((s, idx) => (
            <div
              key={s.key}
              className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700 text-md"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-md bg-indigo-600 text-white font-bold flex items-center justify-center shrink-0 text-sm">
                  {idx + 1}
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {s.label}
                </span>
              </div>
              <span className="font-bold text-slate-500 dark:text-slate-400 shrink-0 ml-2">
                {stats.stageCounts[s.key]}/{stats.total}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Batch Action Bar */}
      <div
        ref={branchListRef}
        className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 text-white rounded-xl p-4 mb-6 shadow-sm scroll-mt-4"
      >
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={
              filteredLocations.length > 0 &&
              filteredLocations.every((l) => selectedLocations.includes(l.value))
            }
            onChange={handleSelectAllFiltered}
            className="w-5 h-5 rounded cursor-pointer accent-indigo-500"
          />
          <div>
            <span className="font-bold text-sm block">Select all visible branches</span>
            <span className="text-xs text-slate-400">
              {selectedLocations.length} branches selected
            </span>
          </div>
        </label>

        <AButton
          type="button"
          variant="primary"
          onClick={processAllSelected}
          disabled={isBulkLoading || selectedLocations.length === 0}
        >
          {isBulkLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Executing...
            </>
          ) : (
            "Run next step for selected"
          )}
        </AButton>
      </div>

      {/* Branch Cards */}
      <div className="space-y-4">
        {filteredLocations.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
            <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-base font-bold text-slate-800 dark:text-white">
              No branches match your current filter
            </p>
          </div>
        ) : (
          filteredLocations.map((location) => {
            const st: LocStatus = statusMap[location.value] || {};
            const doneCount = completedStageCount(st);
            const allCompleted = doneCount === 4;
            const notStarted = doneCount === 0;
            const busy = isAnyRowBusy(location.value);
            const rl = rowLoading[location.value] || {};
            const isChecked = selectedLocations.includes(location.value);

            const stageDone = (key: StageKey) =>
              key === "attendanceCalc"
                ? st.attendanceCalculated
                : key === "attendanceLock"
                ? st.attendanceLocked
                : key === "salaryRun"
                ? st.salaryRunDone
                : st.salaryLocked;

            const stageUnlocked = (key: StageKey) => {
              if (key === "attendanceCalc") return true;
              if (key === "attendanceLock") return Boolean(st.attendanceCalculated);
              if (key === "salaryRun") return Boolean(st.attendanceLocked);
              return Boolean(st.salaryRunDone);
            };

            const stageAction = (key: StageKey) => {
              if (key === "attendanceCalc") handleAttendanceReRun(location.value);
              if (key === "attendanceLock") handleAttendanceLock(location.value);
              if (key === "salaryRun") handleSalaryRun(location.value);
              if (key === "salaryLock") handleSalaryLock(location.value);
            };

            const initials = location.label.slice(0, 2).toUpperCase();

            return (
              <div
                key={location.value}
                className={`rounded-xl bg-white dark:bg-slate-900 border transition-all overflow-hidden shadow-sm ${
                  isChecked
                    ? "border-indigo-500 ring-2 ring-indigo-500/20"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                {/* Card Header */}
                <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleCheckboxChange(location.value)}
                      className="w-5 h-5 rounded cursor-pointer accent-indigo-600"
                    />
                    <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base text-slate-900 dark:text-white">
                          {location.label}
                        </h3>
                        <span className="text-xs font-mono text-slate-400">
                          #{location.value}
                        </span>
                      </div>
                      {location.Join_Date && (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          last lock {formatDateToDDMMYY(location.Join_Date)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        allCompleted
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                          : notStarted
                          ? "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                      }`}
                    >
                      {allCompleted
                        ? "Closed"
                        : notStarted
                        ? "Not started"
                        : "In progress"}
                    </span>
                    <div className="text-right">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                        {doneCount} of 4 done
                      </span>
                      <div className="w-24 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mt-1 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            allCompleted ? "bg-emerald-500" : "bg-indigo-600"
                          }`}
                          style={{ width: `${(doneCount / 4) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4 Stages */}
                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
                  {STAGES.map((stage, idx) => {
                    const isDone = Boolean(stageDone(stage.key));
                    const isUnlocked = stageUnlocked(stage.key);
                    const isLoading = Boolean(rl[stage.key]);

                    let metaDetails: ProcessDetails | undefined;
                    let showLockDateChip = false;
                    if (stage.key === "attendanceCalc")
                      metaDetails = st.attendanceCalcDetails;
                    else if (stage.key === "attendanceLock") {
                      metaDetails = st.attendanceLockDetails;
                      showLockDateChip = true;
                    } else if (stage.key === "salaryRun")
                      metaDetails = st.salaryRunDetails;
                    else if (stage.key === "salaryLock") {
                      metaDetails = st.salaryLockDetails;
                      showLockDateChip = true;
                    }

                    return (
                      <div
                        key={stage.key}
                        className={`rounded-xl border p-4 flex flex-col justify-between transition-all ${
                          isDone
                            ? "bg-emerald-50/60 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800/50"
                            : isUnlocked
                            ? "bg-white dark:bg-slate-900 border-indigo-400 dark:border-indigo-500"
                            : "bg-slate-50/70 dark:bg-slate-800/30 border-slate-200 dark:border-slate-700/60 opacity-80"
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2.5 mb-2">
                            <span
                              className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 ${
                                isDone
                                  ? "bg-emerald-600 text-white"
                                  : isUnlocked
                                  ? "bg-indigo-600 text-white"
                                  : "bg-slate-200 dark:bg-slate-700 text-slate-500"
                              }`}
                            >
                              {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                            </span>
                            <span className="font-bold text-sm text-slate-900 dark:text-white">
                              {stage.short}
                            </span>
                          </div>

                          <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 mb-3">
                            {isDone ? (
                              <span className="text-emerald-700 dark:text-emerald-300 font-medium block">
                                Done
                              </span>
                            ) : isUnlocked ? (
                              <span className="text-indigo-600 dark:text-indigo-400 font-medium block">
                                Ready to run
                              </span>
                            ) : (
                              <span className="block">Needs step {idx} first</span>
                            )}

                            {showLockDateChip && metaDetails?.lockDate && (
                              <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                                <Calendar className="w-3 h-3" />
                                <span>
                                  Lock:{" "}
                                  {String(metaDetails.lockDate)
                                    .slice(0, 10)
                                    .split("-")
                                    .reverse()
                                    .join("-")}
                                </span>
                              </div>
                            )}

                            {metaDetails?.completedBy && (
                              <div className="flex items-center gap-1 text-slate-400">
                                <User className="w-3 h-3" />
                                <span>By: {metaDetails.completedBy}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2">
                          {(!isDone || stage.key === "attendanceCalc") && (
                            <AButton
                              type="button"
                              variant={isDone ? "outline" : isUnlocked ? "primary" : "outline"}
                              onClick={() => stageAction(stage.key)}
                              disabled={busy || isLoading || (!isUnlocked && !isDone)}
                              className="w-full !py-2 !text-xs"
                            >
                              {isLoading ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  Processing...
                                </>
                              ) : isDone ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5" />
                                  Re-run Calculation
                                </>
                              ) : !isUnlocked ? (
                                <>
                                  <Lock className="w-3.5 h-3.5" />
                                  Locked
                                </>
                              ) : (
                                <>Run · {stage.short}</>
                              )}
                            </AButton>
                          )}

                          {stage.key === "attendanceCalc" &&
                            (isDone || metaDetails?.completionDate) &&
                            (st.hasAtnData ? (
                              <div className="text-xs font-semibold text-amber-700 bg-amber-50 p-2 rounded-lg">
                                Attendance rerun in progress ({st.atnPendingCount} queued)
                              </div>
                            ) : (
                              <AButton
                                type="button"
                                variant="outline"
                                onClick={() =>
                                  downloadAttendanceReport(location.value, location.label)
                                }
                                disabled={downloadingReport[`atn-${location.value}`]}
                                className="w-full !py-1.5 !text-xs !text-emerald-700 !border-emerald-300"
                              >
                                <FileSpreadsheet className="w-3.5 h-3.5" />
                                {downloadingReport[`atn-${location.value}`]
                                  ? "Downloading..."
                                  : "Attendance Report"}
                              </AButton>
                            ))}

                          {stage.key === "salaryRun" &&
                            (isDone || metaDetails?.completionDate) &&
                            (st.hasSlryData ? (
                              <div className="text-xs font-semibold text-amber-700 bg-amber-50 p-2 rounded-lg">
                                Salary rerun in progress ({st.slryPendingCount} queued)
                              </div>
                            ) : (
                              <AButton
                                type="button"
                                variant="outline"
                                onClick={() =>
                                  downloadSalaryReport(location.value, location.label)
                                }
                                disabled={downloadingReport[`slry-${location.value}`]}
                                className="w-full !py-1.5 !text-xs !text-sky-700 !border-sky-300"
                              >
                                <FileSpreadsheet className="w-3.5 h-3.5" />
                                {downloadingReport[`slry-${location.value}`]
                                  ? "Downloading..."
                                  : "Salary Report"}
                              </AButton>
                            ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Lock Date Modal */}
      {showLockModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700 relative">
            <button
              type="button"
              onClick={closeLockModal}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center mb-4">
              <CalendarDays className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {currentProcessType === "all"
                ? "Batch Lock Date Required"
                : "Set Branch Lock Date"}
            </h2>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              Select the closing cutoff date to be written into the branch lock records.
            </p>
            <div className="mb-6">
              <Einput
                title="Closing Cutoff Date"
                type="date"
                name="lockDate"
                value={lockDate}
                handleInputChange={(_n: string, value: string) => setLockDate(value)}
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <AButton type="button" variant="outline" onClick={closeLockModal}>
                Cancel
              </AButton>
              <AButton
                type="button"
                variant="primary"
                onClick={() => {
                  if (currentProcessType === "all") handleLockDateConfirm();
                  else if (currentProcessType === "lock") handleLockConfirmForSingle();
                  else if (currentProcessType === "salaryLock") handleSalaryLockConfirm();
                }}
              >
                <Check className="w-4 h-4" />
                Confirm & Lock
              </AButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

