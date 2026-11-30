"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Swal from "sweetalert2";
import { FaLock } from "react-icons/fa";
import { CheckCircle2, Clock } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Eselect from "@/components/atoms/Eselect";
import HashloaderComponent from "@/components/Templates/hashloader";

function showSideAlert(message: string, type: "success" | "error" | "warning" | "info") {
  Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 4000,
    timerProgressBar: true,
  }).fire({
    icon: type,
    title: message,
  });
}

const monthsArray = [
  { label: "Jan", value: "1" },
  { label: "Feb", value: "2" },
  { label: "Mar", value: "3" },
  { label: "Apr", value: "4" },
  { label: "May", value: "5" },
  { label: "Jun", value: "6" },
  { label: "Jul", value: "7" },
  { label: "Aug", value: "8" },
  { label: "Sep", value: "9" },
  { label: "Oct", value: "10" },
  { label: "Nov", value: "11" },
  { label: "Dec", value: "12" },
  { label: "All", value: "13" },
];

interface EmployeeSalaryRunProps {
  isDialogMode?: boolean;
}

export default function EmployeeSalaryRunPage({
  isDialogMode = false,
}: EmployeeSalaryRunProps) {
  const user: any = useCurrentUser();
  const router = useRouter();

  const userRef = React.useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const getCompCode = () => {
    const u = userRef.current || user;
    return u?.Comp_Code || u?.compcode || u?.company;
  };

  const getUserName = () => {
    const u = userRef.current || user;
    return u?.name || u?.userName || "";
  };

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();

  const [isLoading, setIsLoading] = useState(false);
  const [empcode, setEmpcode] = useState<any[]>([]);
  const [locationOptions, setLocationOptions] = useState<any[]>([]);
  const [lastRunResult, setLastRunResult] = useState<any | null>(null);

  const [form, setForm] = useState({
    Emp_Code: "",
    SalMnth: (currentDate.getMonth() + 1).toString(),
    SalYear: currentYear.toString(),
    LOCATION: "",
  });

  const yearsArray = useMemo(() => {
    return Array.from({ length: 11 }, (_, i) => {
      const yr = currentYear - 5 + i;
      return {
        label: yr.toString(),
        value: yr.toString(),
      };
    });
  }, [currentYear]);

  const handleChange = (name: string, value: any) => {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Fetch employees list
  useEffect(() => {
    const compCode = getCompCode();
    if (!compCode) return;

    const fetchEmployees = async () => {
      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/employee/all`,
          {},
          { headers: { compcode: compCode, name: getUserName() } }
        );

        const list = response.data?.data || [];
        const options = list.map((item: any) => {
          const code =
            item.EMPCODE ||
            item.EmpCode ||
            item.Emp_Code ||
            item.EmployeeCode ||
            item.value ||
            "";
          const name =
            item.Emp_Name ||
            item.EmployeeName ||
            item.EmpName ||
            item.Name ||
            item.label ||
            "";

          const rawCode = String(code || "").trim();
          let cleanName = String(name || "").trim();

          if (rawCode && cleanName.startsWith(rawCode)) {
            cleanName = cleanName
              .slice(rawCode.length)
              .trim()
              .replace(/^[-·–:]\s*/, "");
          }

          const label = cleanName ? `${rawCode} · ${cleanName}` : rawCode;

          return {
            value: String(code),
            label: label,
            empCode: code,
            empName: cleanName || code,
          };
        });
        setEmpcode(options);
      } catch (err: any) {
        console.error("Error fetching employees:", err);
      }
    };

    fetchEmployees();
  }, [user?.Comp_Code]);

  // Fetch locations
  useEffect(() => {
    const compCode = getCompCode();
    if (!compCode) return;

    const fetchLocations = async () => {
      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/interview/candreg`,
          null,
          {
            headers: {
              compcode: compCode,
              name: getUserName(),
            },
          }
        );

        const rawLocations = response.data?.location || [];
        const options = rawLocations.map((loc: any) => {
          if (typeof loc === "object" && loc !== null) {
            const val =
              loc.value ??
              loc.loc_code ??
              loc.code ??
              loc.BranchCode ??
              loc.id ??
              loc.label ??
              "";
            const lbl =
              loc.label ??
              loc.loc_name ??
              loc.name ??
              loc.BranchName ??
              val ??
              "";
            return {
              value: String(val),
              label: String(lbl),
            };
          }
          return {
            value: String(loc),
            label: String(loc),
          };
        });

        setLocationOptions(options);
      } catch (error) {
        console.error("Error fetching locations:", error);
      }
    };

    fetchLocations();
  }, [user?.Comp_Code]);

  // Run salary processing
  const Show = async () => {
    const compCode = getCompCode();
    if (!compCode) {
      showSideAlert("Company code missing.", "error");
      return;
    }

    // Confirm alert if no employee selected
    if (!form.Emp_Code) {
      const result = await Swal.fire({
        icon: "info",
        title: "Employee not selected",
        text: `You have not selected any employee. Salary run will be calculated for your selected branch (${user?.branch || "All Branches"}). Do you want to continue?`,
        showCancelButton: true,
        confirmButtonText: "Yes, run for branch",
        cancelButtonText: "Cancel",
      });

      if (!result.isConfirmed) {
        return;
      }
    }

    setIsLoading(true);
    try {
      const payload: any = {
        MONTH: form?.SalMnth,
        YEAR: form?.SalYear,
      };

      if (form.Emp_Code) {
        payload.Emp_Code = form.Emp_Code;
      } else {
        payload.locations = [form?.LOCATION || user?.branch];
      }

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/SalaryLock/Daily_Wages_emp_slryrun_byLoction`,
        payload,
        {
          headers: {
            compcode: compCode,
            name: getUserName(),
          },
        }
      );

      const successMsg = res?.data?.message || "Salary run completed successfully.";
      showSideAlert(successMsg, "success");

      const monthLabel =
        monthsArray.find((m) => m.value === form.SalMnth?.toString())?.label ||
        form.SalMnth;

      setLastRunResult({
        success: true,
        message: successMsg,
        period: `${monthLabel} ${form.SalYear}`,
        target: form.Emp_Code ? `Employee: ${form.Emp_Code}` : `Location: ${form.LOCATION || user?.branch || "Default"}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      });
    } catch (err: any) {
      console.error(err);
      showSideAlert(
        err?.response?.data?.message || "Something went wrong while running salary.",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Salary Lock Redirect
  const handleSalaryLock = async () => {
    if (!form.SalMnth || !form.SalYear) {
      return showSideAlert("Please select month and year first.", "warning");
    }

    const monthLabel =
      monthsArray.find((m) => m.value === form.SalMnth?.toString())?.label ||
      form.SalMnth;

    const result = await Swal.fire({
      icon: "warning",
      title: "Lock Salary?",
      html: `You are about to lock salary for <b>${monthLabel} ${form.SalYear}</b>.<br/><br/>
             Once locked, <b>no changes</b> (attendance, deduction, earnings, etc.) will be allowed
             for this month and year. This action is <b>not easily reversible</b>.<br/><br/>
             Are you sure you want to proceed?`,
      showCancelButton: true,
      confirmButtonText: "Yes, proceed to lock",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
    });

    if (!result.isConfirmed) return;

    router.push(`/autovyn/payroll/Payroll/Salary_Lock`);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#070D18] p-3 sm:p-4 lg:p-6 text-slate-800 dark:text-slate-100">
      <HashloaderComponent isLoading={isLoading} />

      <div className="mx-auto max-w-[1700px] w-full space-y-4">
        {/* ============================================================== */}
        {/* BREADCRUMB & HEADER */}
        {/* ============================================================== */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight mt-0.5">
              Employee salary run
            </h1>
            <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
              Run salary processing for an employee, then lock the period.
            </p>
          </div>
        </div>

        {/* ============================================================== */}
        {/* MAIN FILTER & ACTION CARD */}
        {/* ============================================================== */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1220] p-4 sm:p-5 shadow-[0_2px_8px_rgba(15,23,42,0.03)] space-y-4">
          {/* Inputs Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-4">
              <Eselect
                title="Employee code"
                name="Emp_Code"
                isMulti={false}
                checkbox={true}
                option={empcode}
                initialValue={form.Emp_Code}
                handleInputChange={handleChange}
                placeholder="Select Employee"
                className="!h-12 w-full rounded-lg text-[13px]"
              />
            </div>

            <div className="md:col-span-2">
              <Eselect
                title="Year"
                name="SalYear"
                option={yearsArray}
                initialValue={form.SalYear?.toString()}
                handleInputChange={handleChange}
                placeholder="Select Year"
                className="!h-12 w-full rounded-lg text-[13px]"
              />
            </div>

            <div className="md:col-span-2">
              <Eselect
                title="Month"
                name="SalMnth"
                option={monthsArray}
                initialValue={form.SalMnth?.toString()}
                handleInputChange={handleChange}
                placeholder="Select Month"
                className="!h-12 w-full rounded-lg text-[13px]"
              />
            </div>

            <div className="md:col-span-2">
              <Eselect
                title="Location"
                name="LOCATION"
                option={locationOptions}
                initialValue={form.LOCATION?.toString()}
                handleInputChange={handleChange}
                placeholder="Select Location"
                className="!h-12 w-full rounded-lg text-[13px]"
              />
            </div>

            <div className="md:col-span-2">
              <AButton
                type="button"
                onClick={Show}
                loading={isLoading}
                disabled={isLoading}
                className="rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white px-4 h-12 font-semibold shadow-xs w-full text-md whitespace-nowrap"
              >
                Employee salary run
              </AButton>
            </div>
          </div>

          {/* Warning Banner & Salary Lock Action */}
          <div className="rounded-xl border border-amber-200/80 dark:border-amber-900/60 bg-[#FFFDF5] dark:bg-amber-950/20 p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-[13px] text-[#B45309] dark:text-amber-300 font-medium">
              Once salary is locked for the selected month and year, no further changes (attendance, deduction, earnings) are allowed for that period.
            </p>
            <AButton
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSalaryLock}
              className="rounded-lg border-amber-300/80 dark:border-amber-800 bg-white hover:bg-amber-50 text-slate-800 dark:text-slate-100 dark:bg-[#0B1220] dark:hover:bg-amber-950/50 px-3.5 h-12 text-md font-semibold shadow-2xs shrink-0 self-end sm:self-auto flex items-center gap-1.5"
            >
              <FaLock size={11} className="text-amber-600 dark:text-amber-400" />
              Salary lock
            </AButton>
          </div>
        </div>

        {/* ============================================================== */}
        {/* RESULT / STATUS PLACEHOLDER CONTAINER */}
        {/* ============================================================== */}
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1220] p-12 sm:p-16 text-center">
          {lastRunResult ? (
            <div className="max-w-md mx-auto space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lastRunResult.message}
              </h3>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2">
                <span>Period: <strong className="text-slate-700 dark:text-slate-300">{lastRunResult.period}</strong></span>
                <span>•</span>
                <span>{lastRunResult.target}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock size={12} /> {lastRunResult.timestamp}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-md text-slate-400 dark:text-slate-500 font-medium">
              Pick the employee, period and location, then run salary to see the result here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

