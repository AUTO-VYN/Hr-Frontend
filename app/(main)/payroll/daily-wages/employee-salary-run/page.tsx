"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Swal from "sweetalert2";
import { FaLock, FaUsers } from "react-icons/fa";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Eselect from "@/components/atoms/Eselect";
import HashloaderComponent from "@/components/Templates/hashloader";

function showSideAlert(
  message: string,
  type: "success" | "error" | "warning" | "info"
) {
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
  { label: "All", value: "13" },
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
];

interface EmployeeSalaryRunProps {
  isDialogMode?: boolean;
}

export default function Employee_Salary_Run({
  isDialogMode = false,
}: EmployeeSalaryRunProps) {
  const user: any = useCurrentUser();
  const router = useRouter();

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();

  const [isLoading, setIsLoading] = useState(false);
  const [empcode, setEmpcode] = useState<any[]>([]);
  const [location, setLocation] = useState<any[]>([]);

  const [form, setForm] = useState<{
    Emp_Code: string[];
    SalMnth: number;
    SalYear: number;
    LOCATION: string[];
  }>({
    Emp_Code: [],
    SalMnth: currentDate.getMonth() + 1,
    SalYear: currentYear,
    LOCATION: [],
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
      [name]: name === "SalMnth" || name === "SalYear" ? Number(value) : value,
    }));
  };

  const handleEmployeeChange = (_name: string, selectedValues: any) => {
    const arr = Array.isArray(selectedValues)
      ? selectedValues
      : selectedValues
      ? [selectedValues]
      : [];

    if (
      arr.length === 1 &&
      typeof arr[0] === "string" &&
      arr[0].includes(",")
    ) {
      const codes = arr[0]
        .split(",")
        .map((id) => id.trim())
        .filter((id) => id !== "" && id !== "null");
      setForm((prev) => ({ ...prev, Emp_Code: codes }));
      return;
    }

    const validCodes = arr
      .map((item) => (typeof item === "object" ? item?.value : item))
      .filter((v) => v !== null && v !== undefined && v !== "" && v !== "null")
      .map(String);

    setForm((prev) => ({ ...prev, Emp_Code: validCodes }));
  };

  const handleLocationChange = (_name: string, selectedValues: any) => {
    const arr = Array.isArray(selectedValues)
      ? selectedValues
      : selectedValues
      ? [selectedValues]
      : [];

    if (
      arr.length === 1 &&
      typeof arr[0] === "string" &&
      arr[0].includes(",")
    ) {
      const locs = arr[0]
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);
      setForm((prev) => ({ ...prev, LOCATION: locs }));
      return;
    }

    const validLocs = arr
      .map((item) => (typeof item === "object" ? item?.value : item))
      .filter((v) => v !== null && v !== undefined && v !== "")
      .map(String);

    setForm((prev) => ({ ...prev, LOCATION: validLocs }));
  };

  const PreData = async () => {
    if (!user?.Comp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/MstData`,
        { branch: user?.branch },
        {
          headers: {
            compcode: user.Comp_Code,
            name: user?.name,
          },
        }
      );
      setLocation(response.data?.Locations || []);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchData = async () => {
    if (!user?.Comp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/all`,
        { branch: form.LOCATION },
        { headers: { compcode: user.Comp_Code, name: user?.name } }
      );
      setEmpcode(response.data?.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    PreData();
  }, [user?.Comp_Code]);

  useEffect(() => {
    fetchData();
  }, [form.LOCATION, user?.Comp_Code]);

  const Show = async () => {
    if (!form.LOCATION || form.LOCATION.length === 0) {
      showSideAlert("Please select at least one location", "warning");
      return;
    }

    if (!form.Emp_Code || form.Emp_Code.length === 0) {
      showSideAlert("Please select at least one employee", "warning");
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        MONTH: form?.SalMnth,
        YEAR: form?.SalYear,
        Emp_Code: form.Emp_Code,
      };

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/SalaryLock/Daily_Wages_emp_slryrun_byLoction`,
        payload,
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );

      showSideAlert(res?.data?.message || "Salary run completed.", "success");
    } catch (err) {
      console.log(err);
      showSideAlert("Something went wrong while running salary.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSalaryLock = async () => {
    if (!form.SalMnth || !form.SalYear) {
      return showSideAlert("Please select month and year first.", "warning");
    }

    const monthLabel =
      monthsArray.find((m) => Number(m.value) === Number(form.SalMnth))?.label ||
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
    <div className="p-4 md:p-6 space-y-5 bg-slate-50 dark:bg-slate-950 min-h-screen">
      {/* ===== HEADER ===== */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-6 py-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
            <FaUsers size={22} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h1 className="font-bold text-xl text-slate-900 dark:text-white tracking-tight">
              Employee Salary Run
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Run salary processing for employees
            </p>
          </div>
        </div>

    
      </div>

      {/* ===== FILTER CARD ===== */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 md:p-6">
        <div className="grid grid-cols-12 gap-4 items-end">
          <div className="col-span-12 md:col-span-6 lg:col-span-3">
            <Eselect
              title="Location"
              name="LOCATION"
              option={location}
              isMulti={true}
              checkbox={true}
              initialValue={form.LOCATION}
              handleInputChange={handleLocationChange}
              className="h-12 rounded-lg"
            />
          </div>

          <div className="col-span-12 md:col-span-6 lg:col-span-4">
            <Eselect
              title="Employee Code"
              name="Emp_Code"
              option={empcode}
              isMulti={true}
              checkbox={true}
              initialValue={form.Emp_Code}
              handleInputChange={handleEmployeeChange}
              className="h-12 rounded-lg"
            />
          </div>

          <div className="col-span-12 sm:col-span-6 lg:col-span-2">
            <Eselect
              title="Year"
              name="SalYear"
              option={yearsArray}
              initialValue={String(form.SalYear)}
              handleInputChange={handleChange}
              className="h-12 rounded-lg"
            />
          </div>

          <div className="col-span-12 sm:col-span-6 lg:col-span-1">
            <Eselect
              title="Month"
              name="SalMnth"
              option={monthsArray}
              initialValue={String(form.SalMnth)}
              handleInputChange={handleChange}
              className="h-12 rounded-lg"
            />
          </div>

          <div className="col-span-12 lg:col-span-2">
            <AButton
              type="button"
              variant="primary"
              onClick={Show}
              className="w-full h-12 rounded-lg font-semibold"
            >
              Employee Salary Run
            </AButton>
          </div>

          <div className="col-span-12 flex flex-wrap items-center justify-between gap-3 mt-2 border-t border-slate-100 dark:border-slate-800 pt-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 italic">
              Once salary is locked for the selected month &amp; year, no further
              changes (attendance, deduction, earnings) will be allowed for that
              period.
            </p>
            <AButton
              type="button"
              variant="primary"
              onClick={handleSalaryLock}
              className="h-11 px-5 rounded-lg font-semibold bg-rose-600 hover:bg-rose-700 text-white whitespace-nowrap"
            >
              <FaLock size={14} /> Salary Lock
            </AButton>
          </div>
        </div>
      </div>

      <HashloaderComponent isLoading={isLoading} />
    </div>
  );
}
