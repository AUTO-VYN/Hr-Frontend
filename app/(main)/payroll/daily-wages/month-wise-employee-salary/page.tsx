"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Swal from "sweetalert2";
import { ChevronDown, ChevronUp, Pencil } from "lucide-react";
import { FaUsers } from "react-icons/fa";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Eselect from "@/components/atoms/Eselect";
import HashloaderComponent from "@/components/Templates/hashloader";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

const getCards = (item: any) => [
  {
    title: "Present Days",
    value: item.Present,
    isAmount: false,
    bg: "#F0FDF4",
    border: "#BBF7D0",
    titleColor: "#166534",
    valueColor: "#15803D",
  },
  {
    title: "Absent Days",
    value: item.Absent,
    isAmount: false,
    bg: "#FEF2F2",
    border: "#FECACA",
    titleColor: "#991B1B",
    valueColor: "#DC2626",
  },
  {
    title: "OT Days",
    value: item.OTDays,
    isAmount: false,
    bg: "#ECFDF5",
    border: "#A7F3D0",
    titleColor: "#065F46",
    valueColor: "#059669",
  },
  {
    title: "Daily Wages",
    value: item.DailyWages,
    isAmount: true,
    bg: "#FFFBEB",
    border: "#FDE68A",
    titleColor: "#92400E",
    valueColor: "#D97706",
  },
  {
    title: "Gross Salary",
    value: item.BasicSalary,
    isAmount: true,
    bg: "#EFF6FF",
    border: "#BFDBFE",
    titleColor: "#1D4ED8",
    valueColor: "#2563EB",
  },
  {
    title: "OT Amount",
    value: item.OTAmount,
    isAmount: true,
    bg: "#ECFEFF",
    border: "#A5F3FC",
    titleColor: "#155E75",
    valueColor: "#0891B2",
  },
  {
    title: "Deduction",
    value: item.Deduction,
    isAmount: true,
    bg: "#FFF7ED",
    border: "#FED7AA",
    titleColor: "#C2410C",
    valueColor: "#EA580C",
  },
  {
    title: "Net Pay",
    value: item.NetPay,
    isAmount: true,
    bg: Number(item.NetPay) < 0 ? "#FEF2F2" : "#F5F3FF",
    border: Number(item.NetPay) < 0 ? "#FECACA" : "#DDD6FE",
    titleColor: Number(item.NetPay) < 0 ? "#991B1B" : "#6D28D9",
    valueColor: Number(item.NetPay) < 0 ? "#DC2626" : "#7C3AED",
  },
];

interface MonthWiseEmployeeSalaryProps {
  isDialogMode?: boolean;
}

export default function Month_Wise_Employee_Salary({
  isDialogMode = false,
}: MonthWiseEmployeeSalaryProps) {
  const user: any = useCurrentUser();
  const router = useRouter();
  const currentDate = new Date();

  const [isLoading, setIsLoading] = useState(false);
  const [empcode, setEmpcode] = useState<any[]>([]);
  const [monthData, setMonthData] = useState<any[]>([]);
  const [expandedMonths, setExpandedMonths] = useState<number[]>([]);

  const [form, setForm] = useState<{
    Emp_Code: string;
    SalMnth: number;
  }>({
    Emp_Code: "",
    SalMnth: currentDate.getMonth() + 1,
  });

  const [deductionPopup, setDeductionPopup] = useState(false);
  const [deductionData, setDeductionData] = useState<any[]>([]);
  const [totalDeduction, setTotalDeduction] = useState(0);

  const handleChange = (name: string, value: any) => {
    setForm((prev) => ({
      ...prev,
      [name]: name === "SalMnth" ? Number(value) : value,
    }));
  };

  const toggleMonth = (month: number) => {
    setExpandedMonths((prev) =>
      prev.includes(month) ? prev.filter((m) => m !== month) : [...prev, month]
    );
  };

  useEffect(() => {
    if (!user?.Comp_Code) return;
    const fetchData = async () => {
      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/employee/all`,
          {},
          { headers: { compcode: user.Comp_Code, name: user?.name } }
        );
        setEmpcode(response.data?.data || []);
      } catch (err) {
        console.log(err);
      }
    };
    fetchData();
  }, [user?.Comp_Code]);

  const getSalarySummary = async () => {
    if (!form.Emp_Code) {
      showSideAlert("Please select employee.", "warning");
      return;
    }
    try {
      setIsLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/hrmsreport/MonthWiseEmployeeSalarySummary`,
        {
          Emp_Code: form.Emp_Code,
          SalMnth: form.SalMnth,
          loc_code: Array.isArray(user?.branch) ? user.branch : [user?.branch],
        },
        { headers: { compcode: user?.Comp_Code, name: user?.name } }
      );

      if (response.data.success) {
        setMonthData(response.data.data || []);

        if (Number(form.SalMnth) === 13) {
          setExpandedMonths([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
        } else {
          setExpandedMonths([Number(form.SalMnth)]);
        }
      } else {
        showSideAlert(response.data.message, "error");
      }
    } catch (err: any) {
      showSideAlert(err.response?.data?.message || err.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const getDeductionDetails = async (month: number) => {
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/hrmsreport/MonthWiseDeductionDetails`,
        {
          Emp_Code: form.Emp_Code,
          Month: month,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      setDeductionData(res.data.data || []);
      setTotalDeduction(res.data.total || 0);
      setDeductionPopup(true);
    } catch (err) {
      console.log(err);
    }
  };

  const GotoDeductionPage = () => {
    setIsLoading(true);
    router.push("/payroll/daily-wages/employee-deduction");
    setIsLoading(false);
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
              Month Wise Employee Salary
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Annual salary breakdown per month
            </p>
          </div>
        </div>

        {!isDialogMode && (
          <AButton
            type="button"
            variant="outline"
            onClick={() => window.history.back()}
          >
            Back
          </AButton>
        )}
      </div>

      {/* ===== FILTER CARD ===== */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
        <div className="grid grid-cols-12 gap-4 items-end">
          <div className="col-span-12 lg:col-span-4">
            <Eselect
              title="Employee Code"
              name="Emp_Code"
              initialValue={form.Emp_Code}
              option={empcode}
              handleInputChange={handleChange}
              className="h-12 rounded-lg"
            />
          </div>

          <div className="col-span-12 lg:col-span-3">
            <Eselect
              title="Month"
              name="SalMnth"
              initialValue={String(form.SalMnth)}
              option={monthsArray}
              handleInputChange={handleChange}
              className="h-12 rounded-lg"
            />
          </div>

          <div className="col-span-12 lg:col-span-2">
            <AButton
              type="button"
              variant="primary"
              onClick={getSalarySummary}
              className="w-full h-12 rounded-lg font-semibold text-md"
            >
              Submit
            </AButton>
          </div>
        </div>
      </div>

      {/* ===== MONTH CARDS ===== */}
      {monthData.length > 0 && (
        <div className="space-y-3">
          {monthData.map((item) => {
            const isExpanded = expandedMonths.includes(item.Month);
            const hasData =
              item.Present > 0 || item.Salary > 0 || item.Deduction > 0;
            const cards = getCards(item);

            return (
              <div
                key={item.Month}
                className={`bg-white dark:bg-slate-900 rounded-2xl shadow-sm border overflow-hidden transition-all ${
                  isExpanded
                    ? "border-indigo-500 dark:border-indigo-500"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                {/* Month Header */}
                <div
                  className={`flex items-center justify-between px-5 py-3.5 cursor-pointer transition-colors ${
                    isExpanded
                      ? "bg-indigo-50/70 dark:bg-indigo-950/30"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  }`}
                  onClick={() => toggleMonth(item.Month)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm text-white shadow-sm bg-gradient-to-br from-indigo-600 to-indigo-700">
                      {item.MonthName}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white text-base">
                        {item.MonthName} {new Date().getFullYear()}
                      </p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Present:{" "}
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            {item.Present}
                          </span>
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Net Pay:{" "}
                          <span
                            className={`font-semibold ${
                              Number(item.NetPay) < 0
                                ? "text-rose-600"
                                : "text-violet-700 dark:text-violet-400"
                            }`}
                          >
                            ₹{Number(item.NetPay).toLocaleString("en-IN")}
                          </span>
                        </span>
                        {!hasData && (
                          <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
                            No Data
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isExpanded ? (
                      <ChevronUp
                        size={20}
                        className="text-indigo-600 dark:text-indigo-400"
                      />
                    ) : (
                      <ChevronDown size={20} className="text-slate-500" />
                    )}
                  </div>
                </div>

                {/* Expanded Content — Stat Cards */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      {cards.map((card) => (
                        <div
                          key={card.title}
                          className="rounded-xl p-4 border"
                          style={{
                            backgroundColor: card.bg,
                            borderColor: card.border,
                          }}
                        >
                          <div
                            onClick={() => {
                              if (card.title === "Deduction") {
                                getDeductionDetails(item.Month);
                              }
                            }}
                            className={
                              card.title === "Deduction"
                                ? "cursor-pointer hover:scale-105 transition-all"
                                : ""
                            }
                          >
                            <p
                              className="text-xs font-medium"
                              style={{ color: card.titleColor }}
                            >
                              {card.title}
                            </p>

                            <p
                              className="text-2xl font-bold mt-1.5"
                              style={{ color: card.valueColor }}
                            >
                              {card.isAmount
                                ? `₹${Number(card.value).toLocaleString("en-IN")}`
                                : card.value}
                            </p>
                          </div>

                          {card.title === "Deduction" && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                GotoDeductionPage();
                              }}
                              className="mt-3 w-full flex items-center justify-center gap-2 rounded-lg bg-[#1E40AF] hover:bg-[#1D4ED8] text-white text-xs font-semibold py-2 transition-all"
                            >
                              <Pencil size={14} />
                              Add Deduction
                            </button>
                          )}

                          {card.title === "Net Pay" && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                router.push(
                                  "/payroll/ars/online-mark-attendance"
                                );
                              }}
                              className="mt-3 w-full flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold py-2 transition-all"
                            >
                              Check to Date Wise
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ===== EMPTY STATE ===== */}
      {!isLoading && monthData.length === 0 && (
        <div className="text-center py-20 text-slate-400">
          <FaUsers size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">
            Select employee and click Submit to view salary data
          </p>
        </div>
      )}

      {/* ===== DEDUCTION DETAILS DIALOG ===== */}
      <Dialog open={deductionPopup} onOpenChange={setDeductionPopup}>
        <DialogContent className="sm:max-w-[540px] p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900">
            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white">
              Deduction Details
            </DialogTitle>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monthly breakdown of deductions
            </p>
          </DialogHeader>

          <div className="p-4 max-h-[65vh] overflow-y-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <th className="text-left p-3 text-slate-600 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider">
                    Month
                  </th>
                  <th className="text-left p-3 text-slate-600 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider">
                    Year
                  </th>
                  <th className="text-left p-3 text-slate-600 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider">
                    Date
                  </th>
                  <th className="text-right p-3 text-slate-600 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {deductionData.map((row: any, i: number) => (
                  <tr
                    key={i}
                    className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="p-3 text-slate-900 dark:text-slate-100 font-medium">
                      {row.Mnth}
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">
                      {row.Yr}
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">
                      {row.Rec_Date
                        ? new Date(row.Rec_Date).toLocaleDateString("en-GB")
                        : "-"}
                    </td>
                    <td className="p-3 text-right font-medium">
                      <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-md">
                        ₹{Number(row.Ded_Amt).toLocaleString("en-IN")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-blue-50 dark:bg-slate-800">
                  <td
                    colSpan={3}
                    className="p-3 text-slate-900 dark:text-white font-bold text-base"
                  >
                    Total Deduction
                  </td>
                  <td className="p-3 text-right">
                    <span className="text-blue-800 dark:text-blue-300 font-bold text-lg bg-blue-100 dark:bg-blue-900/40 px-4 py-1.5 rounded-lg">
                      ₹{Number(totalDeduction).toLocaleString("en-IN")}
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </DialogContent>
      </Dialog>

      <HashloaderComponent isLoading={isLoading} />
    </div>
  );
}
