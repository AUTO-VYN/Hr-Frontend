"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { Building2, Check, RefreshCw, User } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useToast } from "@/app/hooks/useToast";
import Toast from "@/components/ui/Toast";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import { StatCard } from "@/components/Templates/card";
import HashloaderComponent from "@/components/Templates/hashloader";

function showSideAlert(
  message: string,
  type: "success" | "warning" | "error" | "info"
) {
  const ToastAlert = Swal.mixin({
    toast: true,
    position: "bottom-end",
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

  ToastAlert.fire({
    icon: type,
    title: message,
  });
}

const STAGES_DEF = [
  { id: 1, name: "Initiate Resignation", completedName: "Initiated Resignation", key: "initiated", group: "employee" },
  { id: 2, name: "Select Last Working Day", completedName: "Selected Last Working Day", key: "last_working_day", group: "employee" },
  { id: 3, name: "Provide Details", completedName: "Provided Details", key: "details_provided", group: "employee" },
  { id: 4, name: "Submit Resignation", completedName: "Submitted Resignation", key: "submitted", group: "employee" },
  { id: 5, name: "Manager/HOD Notification", completedName: "Manager Notified", key: "manager_notified", group: "hod" },
  { id: 6, name: "Manager/HOD Review", completedName: "Manager Reviewed", key: "manager_reviewed", group: "hod" },
  { id: 7, name: "Manager/HOD Approval", completedName: "Manager Approved", key: "manager_approved", group: "hod" },
  { id: 8, name: "HR Notification", completedName: "HR Notified", key: "hr_notified", group: "hr" },
  { id: 9, name: "Handover Process", completedName: "Handover Completed", key: "handover_done", group: "hr" },
  { id: 10, name: "HR Clearance", completedName: "HR Clearance Done", key: "hr_clearance", group: "hr" },
  { id: 11, name: "Exit Interview Form", completedName: "Exit Interview Done", key: "exit_interview_done", group: "hr" },
  { id: 12, name: "Final Settlement", completedName: "Final Settlement Done", key: "final_settlement_done", group: "ceo" },
  { id: 13, name: "CEO Review", completedName: "CEO Reviewed", key: "ceo_reviewed", group: "ceo" },
  { id: 14, name: "Resignation Completed", completedName: "Resignation Completed", key: "completed", group: "ceo" },
];

const GROUP_META = [
  { key: "employee", label: "Employee", accentBar: "border-t-indigo-500" },
  { key: "hod", label: "Manager / HOD", accentBar: "border-t-[#f59e0b]" },
  { key: "hr", label: "HR & Settlement", accentBar: "border-t-sky-500" },
  { key: "ceo", label: "CEO", accentBar: "border-t-emerald-500" },
];

function getInitials(name: any) {
  if (!name) return "EE";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return String(name).substring(0, 2).toUpperCase();
}

export default function EmployeeExitTrackerPage() {
  const user = useCurrentUser() as any;
  const userRef = useRef<any>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();

  const [locations, setLocations] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [employeeData, setEmployeeData] = useState<any>(null);
  const [exitRequest, setExitRequest] = useState<any>(null);
  const [stageDetails, setStageDetails] = useState<any[]>([]);
  const [percentage, setPercentage] = useState<number>(0);
  const [hasActiveRequest, setHasActiveRequest] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLocationSet, setIsLocationSet] = useState(false);

  const fetchLocations = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/masters`,
        {},
        {
          headers: {
            compcode: activeUser?.Comp_Code,
          },
        }
      );
      setLocations(
        (response?.data?.data?.LOCATION || []).map((item: any) => ({
          ...item,
          value: String(item.value),
        }))
      );
    } catch (error) {
      console.error("Error fetching locations:", error);
      showSideAlert("Failed to fetch locations", "error");
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      fetchLocations();
    }
  }, [user?.Comp_Code]);

  useEffect(() => {
    if (locations.length > 0 && user?.branch && !isLocationSet) {
      const userBranch = String(user.branch);
      const defaultLocation = locations.find(
        (loc) => String(loc.value) === userBranch
      );

      if (defaultLocation) {
        setSelectedLocation(String(defaultLocation.value));
      } else {
        setSelectedLocation(String(locations[0]?.value || ""));
      }
      setIsLocationSet(true);
    }
  }, [locations, user?.branch, isLocationSet]);

  const fetchEmployees = async (location: string) => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/findEmployeesByLocation`,
        { branch: [location] },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );

      if (response.data.success) {
        setEmployees(response.data.Employees || []);
      } else {
        setEmployees([]);
      }
    } catch (err) {
      console.error(err);
      setEmployees([]);
      showSideAlert("Failed to fetch employees", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedLocation && user?.Comp_Code) {
      fetchEmployees(selectedLocation);
      setSelectedEmployee("");
      setEmployeeData(null);
      setExitRequest(null);
      setStageDetails([]);
      setPercentage(0);
      setHasActiveRequest(false);
    } else {
      setEmployees([]);
      setSelectedEmployee("");
      setEmployeeData(null);
      setExitRequest(null);
      setStageDetails([]);
      setPercentage(0);
      setHasActiveRequest(false);
    }
  }, [selectedLocation, user?.Comp_Code]);

  const fetchEmployeeStage = async (empCode: string) => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code || !empCode) return;
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/getEmployeeExitStatus`,
        { Emp_Code: empCode },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );

      if (response.data.Status) {
        const data = response.data.Data;
        setEmployeeData(data.employee);
        setExitRequest(data.exitRequest);
        setStageDetails(data.stageProgress?.stageDetails || []);
        setPercentage(data.stageProgress?.percentage || 0);
        setHasActiveRequest(data.hasActiveRequest || false);
      }
    } catch (error) {
      console.error("Error:", error);
      showSideAlert("Failed to fetch employee exit status", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedEmployee && user?.Comp_Code) {
      fetchEmployeeStage(selectedEmployee);
    } else {
      setEmployeeData(null);
      setExitRequest(null);
      setStageDetails([]);
      setPercentage(0);
      setHasActiveRequest(false);
    }
  }, [selectedEmployee, user?.Comp_Code]);

  const status = useMemo(() => {
    if (!exitRequest) return null;
    return parseInt(exitRequest.Status, 10);
  }, [exitRequest]);

  const statusMeta = useMemo(() => {
    if (status === 0) {
      return {
        text: "Rejected",
        badgeClass:
          "!bg-rose-500/15 !text-rose-700 dark:!text-rose-400 !border-rose-500/30",
      };
    }
    if (status === 1) {
      return {
        text: "Pending HOD Approval",
        badgeClass:
          "!bg-[#f59e0b]/15 !text-[#B45309] dark:!text-[#fbbf24] !border-[#f59e0b]/30",
      };
    }
    if (status === 2) {
      return {
        text: "Pending HR Approval",
        badgeClass:
          "!bg-indigo-500/15 !text-indigo-700 dark:!text-indigo-400 !border-indigo-500/30",
      };
    }
    if (status === 3) {
      return {
        text: "Pending CEO Approval",
        badgeClass:
          "!bg-purple-500/15 !text-purple-700 dark:!text-purple-400 !border-purple-500/30",
      };
    }
    if (status === 4) {
      return {
        text: "Completed",
        badgeClass:
          "!bg-emerald-500/15 !text-emerald-700 dark:!text-emerald-400 !border-emerald-500/30",
      };
    }
    return {
      text: "No Active Request",
      badgeClass:
        "!bg-slate-500/15 !text-slate-600 dark:!text-slate-300 !border-slate-500/30",
    };
  }, [status]);

  const completedCount = useMemo(
    () => stageDetails.filter((s) => s.isCompleted).length,
    [stageDetails]
  );

  const activeStageName = useMemo(() => {
    const active = stageDetails.find((s) => s.isActive);
    if (!active) return status === 4 ? "Completed" : "—";
    const def = STAGES_DEF.find((d) => d.id === active.id);
    return def ? def.name : active.name;
  }, [stageDetails, status]);

  const groupedStages = useMemo(() => {
    return GROUP_META.map((grp) => {
      const items = stageDetails.filter((s) => (s.group || "employee") === grp.key);
      const allDone = items.length > 0 && items.every((s) => s.isCompleted);
      const anyActiveOrDone = items.some((s) => s.isActive || s.isCompleted);
      const stateLabel = allDone
        ? "Complete"
        : anyActiveOrDone
        ? "In progress"
        : "Upcoming";

      return {
        ...grp,
        items,
        stateLabel,
      };
    });
  }, [stageDetails]);

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Exit tracker
          </h1>
          <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
            Where any employee&apos;s exit stands, step by step.
          </p>
        </div>

        {selectedEmployee && (
          <AButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fetchEmployeeStage(selectedEmployee)}
            className="w-full sm:w-auto !h-10 !px-4 !text-sm !rounded-lg justify-center cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Refresh
          </AButton>
        )}
      </div>

      {/* Location & Employee Selection Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Location
            </label>
            <Eselect
              name="location"
              option={locations}
              initialValue={selectedLocation}
              handleInputChange={(_name: string, value: any) => {
                setSelectedLocation(value ? String(value) : "");
                setIsLocationSet(true);
              }}
              placeholder="Select Location"
              className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
            />
          </div>

          <div className="min-w-0">
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Employee
            </label>
            <Eselect
              name="employee"
              option={employees}
              initialValue={selectedEmployee}
              handleInputChange={(_name: string, value: any) =>
                setSelectedEmployee(value ? String(value) : "")
              }
              placeholder="Select Employee"
              disabled={!selectedLocation}
              className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
            />
          </div>
        </div>
      </div>

      {/* Employee Summary Strip */}
      {selectedEmployee && employeeData && (
        <>
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm shrink-0">
                  {getInitials(employeeData?.Emp_Name)}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                    {employeeData?.Emp_Name || "—"}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
                    {employeeData?.Emp_Code || "—"} ·{" "}
                    {employeeData?.Designation || "—"} ·{" "}
                    {employeeData?.Department_label || "—"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-3 sm:gap-4">
                {status === 4 && exitRequest?.Actual_Left_Date && (
                  <div className="min-w-[150px]">
                    <label className="text-[11px] text-slate-400 block mb-1">
                      Last Working Date
                    </label>
                    <Einput
                      name="Actual_Left_Date"
                      type="text"
                      value={String(exitRequest.Actual_Left_Date)}
                      handleInputChange={() => {}}
                      readOnly={true}
                      className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md font-semibold"
                    />
                  </div>
                )}

                <span
                  className={`inline-flex items-center h-12 px-4 rounded-lg text-xs sm:text-md font-semibold border whitespace-nowrap ${statusMeta.badgeClass}`}
                >
                  {statusMeta.text}
                </span>
              </div>
            </div>
          </div>

          {/* 4 StatCards (White bg + normal border) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard
              title="Overall Progress"
              count={`${percentage}%`}
              subtitle={hasActiveRequest ? "Active exit request" : "Status overview"}
              variant="indigo"
              iconBox={false}
              uppercase={false}
              activeClassName="bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800"
              inactiveClassName="bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800"
              titleClassName="text-slate-600 dark:text-slate-300 font-medium"
              countClassName="text-slate-900 dark:text-white"
              icon={<span className="w-2 h-2 rounded-full bg-indigo-500" />}
            />

            <StatCard
              title="Completed Steps"
              count={`${completedCount} / ${stageDetails.length || 14}`}
              subtitle="Stages finished"
              variant="emerald"
              iconBox={false}
              uppercase={false}
              activeClassName="bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800"
              inactiveClassName="bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800"
              titleClassName="text-slate-600 dark:text-slate-300 font-medium"
              countClassName="text-slate-900 dark:text-white"
              icon={<span className="w-2 h-2 rounded-full bg-emerald-500" />}
            />

            <StatCard
              title="Remaining Steps"
              count={Math.max((stageDetails.length || 14) - completedCount, 0)}
              subtitle="Pending completion"
              variant="amber"
              iconBox={false}
              uppercase={false}
              activeClassName="bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800"
              inactiveClassName="bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800"
              titleClassName="text-slate-600 dark:text-slate-300 font-medium"
              countClassName="text-slate-900 dark:text-white"
              icon={<span className="w-2 h-2 rounded-full bg-[#f59e0b]" />}
            />

            <StatCard
              title="Current Stage"
              count={statusMeta.text}
              subtitle={activeStageName}
              variant="indigo"
              iconBox={false}
              uppercase={false}
              activeClassName="bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800"
              inactiveClassName="bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800"
              titleClassName="text-slate-600 dark:text-slate-300 font-medium"
              countClassName="text-slate-900 dark:text-white !text-base sm:!text-lg"
              icon={<span className="w-2 h-2 rounded-full bg-indigo-500" />}
            />
          </div>
        </>
      )}

      {/* 4 Grouped Stage Flow Cards (Matching Screenshot) */}
      {selectedEmployee && stageDetails.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {groupedStages.map((group) => (
              <div
                key={group.key}
                className={`rounded-2xl border border-t-2 border-slate-200/90 dark:border-slate-800 ${group.accentBar} bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4`}
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {group.label}
                  </h3>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-sm font-semibold border ${
                      group.stateLabel === "Complete"
                        ? "!bg-emerald-500/15 !text-emerald-700 dark:!text-emerald-400 !border-emerald-500/30"
                        : group.stateLabel === "In progress"
                        ? "!bg-indigo-500/15 !text-indigo-700 dark:!text-indigo-400 !border-indigo-500/30"
                        : "!bg-slate-100 dark:!bg-slate-800 !text-slate-500 dark:!text-slate-400 !border-slate-200 dark:!border-slate-700"
                    }`}
                  >
                    {group.stateLabel}
                  </span>
                </div>

                <div className="space-y-3.5">
                  {group.items.map((stage: any, idx: number) => {
                    const isCompleted = !!stage.isCompleted;
                    const isActive = !!stage.isActive;
                    const stageDef = STAGES_DEF.find((s) => s.id === stage.id);
                    const displayName = stageDef
                      ? isCompleted
                        ? stageDef.completedName
                        : stageDef.name
                      : stage.name;

                    return (
                      <div key={stage.id} className="flex items-start gap-3">
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              isCompleted
                                ? "bg-emerald-600 text-white"
                                : isActive
                                ? "bg-[#4338CA] text-white ring-4 ring-indigo-500/20 animate-pulse"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            ) : (
                              stage.id
                            )}
                          </div>
                          {idx < group.items.length - 1 && (
                            <div
                              className={`w-[2px] h-5 mt-1 rounded-full ${
                                isCompleted
                                  ? "bg-emerald-500/70"
                                  : "bg-slate-200 dark:bg-slate-800"
                              }`}
                            />
                          )}
                        </div>

                        <div className="min-w-0 pt-0.5">
                          <p
                            className={`text-sm font-semibold leading-snug ${
                              isCompleted || isActive
                                ? "text-slate-900 dark:text-white"
                                : "text-slate-400 dark:text-slate-500"
                            }`}
                          >
                            {displayName}
                          </p>
                          <p
                            className={`text-xs mt-0.5 ${
                              isCompleted
                                ? "text-emerald-600 dark:text-emerald-400 font-medium"
                                : isActive
                                ? "text-indigo-600 dark:text-indigo-400 font-medium"
                                : "text-slate-400 dark:text-slate-500"
                            }`}
                          >
                            {isCompleted
                              ? "Done"
                              : isActive
                              ? "In progress"
                              : "Upcoming"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {status === 0 && (
            <div className="rounded-2xl border border-rose-200 dark:border-rose-800/40 bg-rose-50 dark:bg-rose-950/20 p-4 text-sm text-rose-700 dark:text-rose-300 font-medium">
              ⚠️ This request was rejected. Please contact HR for more information.
            </div>
          )}
        </div>
      )}

      {/* Empty States */}
      {selectedLocation && !selectedEmployee && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 text-center shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="w-14 h-14 rounded-full bg-indigo-500/10 mx-auto flex items-center justify-center mb-3">
            <User className="text-indigo-600 dark:text-indigo-400 w-6 h-6" />
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
            Select an Employee
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Please select an employee to view their exit process status
          </p>
        </div>
      )}

      {!selectedLocation && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 text-center shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="w-14 h-14 rounded-full bg-indigo-500/10 mx-auto flex items-center justify-center mb-3">
            <Building2 className="text-indigo-600 dark:text-indigo-400 w-6 h-6" />
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
            Select a Location
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Please select a location to view employees
          </p>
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

