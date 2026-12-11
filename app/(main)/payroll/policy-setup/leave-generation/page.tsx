"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";

import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import HashloaderComponent from "@/components/Templates/hashloader";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useToast } from "@/app/hooks/useToast";

import {
  LuShieldCheck,
  LuCalendarPlus,
  LuChevronDown,
  LuX,
  LuArrowLeft,
} from "react-icons/lu";

const MONTH_OPTIONS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

const currentYear = new Date().getFullYear();

const YEAR_OPTIONS = Array.from({ length: 7 }, (_, i) => {
  const y = currentYear - 3 + i;
  return { value: y, label: String(y) };
});

type FormState = {
  empCodes: string[];
  policyUTD: string | number;
  monthNo: number;
  yearNo: number;
  leaveValue: string;
};

const EMPTY_FORM: FormState = {
  empCodes: [],
  policyUTD: "",
  monthNo: new Date().getMonth() + 1,
  yearNo: currentYear,
  leaveValue: "",
};

const escapeHtml = (s: unknown) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/* ============================================================
   MULTI SELECT (search + select all + chips)
   ============================================================ */

type OptionItem = {
  value: string;
  label: string;
};

type MultiSelectProps = {
  title: string;
  options: OptionItem[];
  selected: string[];
  onChange: (vals: string[]) => void;
  redlabel?: string;
};

const MultiSelect = ({
  title,
  options,
  selected,
  onChange,
  redlabel,
}: MultiSelectProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, search]);

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((o) => selected.includes(o.value));

  const toggle = (value: string) => {
    onChange(
      selected.includes(value)
        ? selected.filter((v) => v !== value)
        : [...selected, value]
    );
  };

  const toggleAllFiltered = () => {
    if (allFilteredSelected) {
      const remove = new Set(filtered.map((o) => o.value));
      onChange(selected.filter((v) => !remove.has(v)));
    } else {
      const merged = new Set([...selected, ...filtered.map((o) => o.value)]);
      onChange(Array.from(merged));
    }
  };

  const selectedOptions = options.filter((o) => selected.includes(o.value));

  return (
    <div ref={wrapRef} className="relative">
      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
        {title} {redlabel && <span className="text-red-500">{redlabel}</span>}
      </label>

      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="w-full h-12 flex items-center justify-between gap-2 border border-slate-300 dark:border-slate-700 rounded-lg px-3.5 bg-white dark:bg-slate-900 text-left text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
      >
        <span className={selected.length ? "font-medium" : "text-slate-400"}>
          {selected.length
            ? `${selected.length} employees selected`
            : "Select employees"}
        </span>
        <LuChevronDown size={18} className="text-slate-500" />
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden">
          <div className="p-2.5 border-b border-slate-100 dark:border-slate-800">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or code..."
              className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              autoFocus
            />
          </div>

          <label className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-semibold cursor-pointer border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={allFilteredSelected}
              onChange={toggleAllFiltered}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Select All {search ? "(filtered)" : ""} ({filtered.length})
          </label>

          <div className="max-h-60 overflow-y-auto">
            {filtered.length === 0 && (
              <div className="px-3.5 py-4 text-sm text-slate-400 text-center">
                No employee found
              </div>
            )}

            {filtered.map((o) => (
              <label
                key={o.value}
                className="flex items-center gap-2.5 px-3.5 py-2 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(o.value)}
                  onChange={() => toggle(o.value)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                {o.label}
              </label>
            ))}
          </div>
        </div>
      )}

      {selectedOptions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {selectedOptions.map((o) => (
            <span
              key={o.value}
              className="inline-flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold px-2.5 py-1 rounded-md border border-indigo-200/70 dark:border-indigo-700/50"
            >
              {o.label}
              <button
                type="button"
                onClick={() => toggle(o.value)}
                className="hover:text-indigo-900 dark:hover:text-white"
              >
                <LuX size={13} />
              </button>
            </span>
          ))}

          <button
            type="button"
            onClick={() => onChange([])}
            className="text-xs text-rose-600 hover:text-rose-700 font-semibold px-2 py-1"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
};

/* ============================================================
   PAGE
   ============================================================ */

const ManualLeaveGeneration = () => {
  const user = useCurrentUser();
  const router = useRouter();
  const { toast } = useToast();

  /* ---------------- OTP ---------------- */
  const [otp, setOtp] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const otpBoxRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Strict Mode me effect 2 baar chalta hai, isliye guard
  const otpSentOnce = useRef(false);

  /* ---------------- PAGE ---------------- */
  const [loader, setLoader] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [employeeOptions, setEmployeeOptions] = useState<OptionItem[]>([]);
  const [policyOptions, setPolicyOptions] = useState<
    { value: string | number; label: string }[]
  >([]);

  const headers = {
    compcode: user?.Comp_Code,
    name: user?.name,
  };

  /* ---------------- PAGE OPEN => OTP (sirf ek baar) ---------------- */
  useEffect(() => {
    if (!user?.Comp_Code) return;
    if (otpSentOnce.current) return;

    otpSentOnce.current = true;
    sendOtp();
  }, [user?.Comp_Code]);

  /* ---------------- AFTER VERIFY => LOAD MASTERS ---------------- */
  useEffect(() => {
    if (otpVerified) fetchMasters();
  }, [otpVerified]);

  /* ---------------- SEND OTP ---------------- */
  const sendOtp = async () => {
    try {
      setOtpLoading(true);

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/sendCompanyBranchMasterOtp`,
        {},
        { headers }
      );

      if (response.data.Status) {
        setOtpVerified(false);
        setOtp("");

        Swal.fire({
          icon: "success",
          title: "OTP Sent",
          text: "OTP has been sent to the authorized WhatsApp number.",
          timer: 1800,
          showConfirmButton: false,
        });
      }
    } catch (error: any) {
      console.error("SEND OTP ERROR:", error);
      Swal.fire({
        icon: "error",
        title: "OTP Error",
        text: error?.response?.data?.Message || "Failed to send OTP",
      });
    } finally {
      setOtpLoading(false);
    }
  };

  /* ---------------- VERIFY OTP ---------------- */
  const verifyOtp = async () => {
    if (!otp || otp.length !== 4) {
      Swal.fire({
        icon: "warning",
        title: "Invalid OTP",
        text: "Please enter 4 digit OTP.",
      });
      return;
    }

    try {
      setOtpLoading(true);

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/verifyCompanyBranchMasterOtp`,
        { otp },
        { headers }
      );

      if (response.data.Status) {
        setOtpVerified(true);

        Swal.fire({
          icon: "success",
          title: "Verified",
          text: "Manual Leave Generation access granted.",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (error: any) {
      console.error("VERIFY OTP ERROR:", error);
      setOtpVerified(false);
      Swal.fire({
        icon: "error",
        title: "Invalid OTP",
        text: error?.response?.data?.Message || "Invalid OTP",
      });
    } finally {
      setOtpLoading(false);
    }
  };

  /* ---------------- OTP BOX HANDLERS ---------------- */
  const handleOtpDigitChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, "").slice(-1);
    const chars = [0, 1, 2, 3].map((i) => otp[i] || "");
    chars[index] = digit;
    const nextOtp = chars.join("");
    setOtp(nextOtp);

    if (digit && index < 3) {
      otpBoxRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpBoxRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (pasted) {
      setOtp(pasted);
      const focusIdx = Math.min(pasted.length, 3);
      otpBoxRefs.current[focusIdx]?.focus();
    }
  };

  /* ---------------- FETCH EMPLOYEES + LEAVE TYPES ---------------- */
  const fetchMasters = async () => {
    try {
      setLoader(true);

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/admin/getManualLeaveMasters`,
        { headers }
      );

      if (response.data.success) {
        const { employees = [], policies = [] } = response.data.data || {};

        setEmployeeOptions(
          employees.map((e: any) => ({
            value: String(e.EMPCODE).trim(),
            label: `${(e.EMPFIRSTNAME || "").trim()} (${String(e.EMPCODE).trim()})`,
          }))
        );

        setPolicyOptions(
          policies.map((p: any) => ({
            value: p.UTD,
            label: `${p.policy_name} (${p.leave_code})`,
          }))
        );
      }
    } catch (error: any) {
      console.error("FETCH MASTERS ERROR:", error);
      toast({
        title:
          error?.response?.data?.message ||
          "Unable to fetch employees / leave types",
        variant: "destructive",
      });
    } finally {
      setLoader(false);
    }
  };

  /* ---------------- FORM CHANGE ---------------- */
  const handleChange = (name: string, value: any) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLeaveValueChange = (name: string, value: string) => {
    if (/^\d{0,3}(\.\d{0,2})?$/.test(value)) {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  /* ---------------- GENERATE ---------------- */
  const handleGenerate = async () => {
    if (!form.empCodes.length) {
      return Swal.fire({
        icon: "warning",
        title: "Select at least one Employee",
      });
    }
    if (!form.policyUTD) {
      return Swal.fire({ icon: "warning", title: "Leave Type Required" });
    }
    if (!form.monthNo) {
      return Swal.fire({ icon: "warning", title: "Month Required" });
    }
    if (!form.yearNo) {
      return Swal.fire({ icon: "warning", title: "Year Required" });
    }
    if (!form.leaveValue || parseFloat(form.leaveValue) <= 0) {
      return Swal.fire({
        icon: "warning",
        title: "Leave Value Required",
        text: "Leave value must be greater than 0.",
      });
    }

    const selectedEmps = employeeOptions.filter((e) =>
      form.empCodes.includes(e.value)
    );
    const preview = selectedEmps
      .slice(0, 8)
      .map((e) => escapeHtml(e.label))
      .join("<br/>");
    const more =
      selectedEmps.length > 8
        ? `<br/>... and ${selectedEmps.length - 8} more`
        : "";

    const monthLabel = MONTH_OPTIONS.find(
      (m) => m.value === Number(form.monthNo)
    )?.label;
    const policyLabel = policyOptions.find(
      (p) => String(p.value) === String(form.policyUTD)
    )?.label;

    const confirm = await Swal.fire({
      icon: "question",
      title: "Confirm Leave Generation",
      html: `
        <div style="text-align:left">
          <b>Employees (${selectedEmps.length}):</b><br/>${preview}${more}<br/><br/>
          <b>Leave Type:</b> ${escapeHtml(policyLabel)}<br/>
          <b>Month / Year:</b> ${monthLabel} ${form.yearNo}<br/>
          <b>Leave (per employee):</b> ${escapeHtml(form.leaveValue)}
        </div>`,
      showCancelButton: true,
      confirmButtonText: "Generate",
    });

    if (!confirm.isConfirmed) return;

    try {
      setLoader(true);

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/generateManualLeave`,
        { ...form, otp },
        { headers }
      );

      if (response.data.Status) {
        const { generated = [], skipped = [], value } = response.data.Data || {};

        const skippedHtml = skipped.length
          ? `<br/><br/><b>Skipped (${skipped.length}):</b><br/>${skipped
              .slice(0, 10)
              .map((s: any) => `${escapeHtml(s.empCode)} - ${escapeHtml(s.reason)}`)
              .join("<br/>")}${skipped.length > 10 ? "<br/>..." : ""}`
          : "";

        Swal.fire({
          icon: skipped.length ? "warning" : "success",
          title: "Leave Generated",
          html: `<div style="text-align:left"><b>${generated.length}</b> employees got <b>${value}</b> leave.${skippedHtml}</div>`,
        });

        setForm((prev) => ({ ...prev, empCodes: [], leaveValue: "" }));
      }
    } catch (error: any) {
      console.error("GENERATE ERROR:", error);

      // OTP expire ho gaya to wapas OTP screen
      if (error?.response?.status === 401) {
        setOtpVerified(false);
        setOtp("");
      }

      const skipped = error?.response?.data?.Data?.skipped || [];
      const skippedHtml = skipped.length
        ? `<br/><br/>${skipped
            .slice(0, 10)
            .map((s: any) => `${escapeHtml(s.empCode)} - ${escapeHtml(s.reason)}`)
            .join("<br/>")}`
        : "";

      Swal.fire({
        icon: "error",
        title: "Generation Failed",
        html: `<div style="text-align:left">${escapeHtml(
          error?.response?.data?.Message || "Failed to generate leave"
        )}${skippedHtml}</div>`,
      });
    } finally {
      setLoader(false);
    }
  };

  /* ==========================================================
     RENDER
     ========================================================== */
  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-3xl font-bold text-slate-900 dark:text-white">
            Manual leave generation
          </h1>
          <p className="text-md text-slate-500 dark:text-slate-400 mt-0.5">
            Credit leave to employees for a month outside the automatic schedule. Protected by OTP.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {otpVerified && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700/50">
              <LuShieldCheck size={15} />
              VERIFIED
            </span>
          )}
        
        </div>
      </div>

      {/* ==========================================================
         OTP SCREEN
         ========================================================== */}
      {!otpVerified ? (
        <div className="min-h-[65vh] flex items-center justify-center py-6">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg p-8 md:p-10">
            <div className="flex justify-center mb-5">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                <LuShieldCheck size={34} className="text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>

            <h2 className="text-center font-bold text-2xl text-slate-900 dark:text-white">
              Verify it&apos;s you
            </h2>

            <p className="text-center text-base text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
              Manual leave generation changes every employee&apos;s balance, so we sent a{" "}
              <span className="font-semibold text-slate-700 dark:text-slate-200">4-digit</span>{" "}
              code to the authorised WhatsApp number.
            </p>

            {/* 4-Digit OTP Boxes */}
            <div className="flex justify-center gap-4 my-7">
              {[0, 1, 2, 3].map((idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpBoxRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={otp[idx] || ""}
                  onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={handleOtpPaste}
                  className="w-14 h-16 text-center text-xl font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
                />
              ))}
            </div>

            <div className="mt-2">
              <AButton
                type="button"
                variant="default"
                className="w-full h-12 text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                onClick={verifyOtp}
                disabled={otpLoading}
              >
                Verify &amp; continue
              </AButton>
            </div>

            <div className="text-center mt-5 text-sm text-slate-500 dark:text-slate-400">
              Didn&apos;t get it?{" "}
              <button
                type="button"
                onClick={sendOtp}
                disabled={otpLoading}
                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline disabled:opacity-50"
              >
                Resend code
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ==========================================================
           MAIN FORM
           ========================================================== */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm p-5 md:p-6">
          <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
            <LuCalendarPlus size={22} className="text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Leave Generation Details
            </h2>
          </div>

          <div className="grid grid-cols-12 gap-4">
            {/* EMPLOYEES (MULTI) */}
            <div className="col-span-12">
              <Eselect
                title="Employees"
                option={employeeOptions}
                name="empCodes"
                isMulti={true}
                checkbox={true}
                initialValue={form.empCodes}
                handleInputChange={handleChange}
                redlabel="*"
                className="h-12 rounded-lg"
              />
            </div>

            {/* LEAVE TYPE */}
            <div className="col-span-12">
              <Eselect
                title="Leave Type"
                option={policyOptions}
                name="policyUTD"
                initialValue={form.policyUTD ? String(form.policyUTD) : ""}
                handleInputChange={handleChange}
                redlabel="*"
                className="h-12 rounded-lg"
              />
            </div>

            {/* MONTH */}
            <div className="col-span-12 md:col-span-4">
              <Eselect
                title="Month"
                option={MONTH_OPTIONS}
                name="monthNo"
                initialValue={String(form.monthNo)}
                handleInputChange={(name: string, val: any) =>
                  handleChange(name, Number(val))
                }
                redlabel="*"
                className="h-12 rounded-lg"
              />
            </div>

            {/* YEAR */}
            <div className="col-span-12 md:col-span-4">
              <Eselect
                title="Year"
                option={YEAR_OPTIONS}
                name="yearNo"
                initialValue={String(form.yearNo)}
                handleInputChange={(name: string, val: any) =>
                  handleChange(name, Number(val))
                }
                redlabel="*"
                className="h-12 rounded-lg"
              />
            </div>

            {/* LEAVE VALUE */}
            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Leave To Generate"
                name="leaveValue"
                type="text"
                placeholder="e.g. 1 or 1.5"
                value={form.leaveValue}
                handleInputChange={handleLeaveValueChange}
                redlabel="*"
                className="h-12 rounded-lg"
              />
            </div>

            <div className="col-span-12 flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <AButton
                type="button"
                variant="outline"
                onClick={() => setForm(EMPTY_FORM)}
              >
                Reset
              </AButton>

              <AButton
                type="button"
                variant="default"
                onClick={handleGenerate}
                className="min-w-[180px]"
              >
                Generate Leave
              </AButton>
            </div>
          </div>
        </div>
      )}

      <HashloaderComponent isLoading={otpLoading || loader} />
    </div>
  );
};

export default ManualLeaveGeneration;

