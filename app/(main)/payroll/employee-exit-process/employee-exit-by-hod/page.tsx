"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormDataProvider, useFormData } from "../Context/FormDataContext";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import DocumentFileUpload from "@/components/atoms/Documentupload";
import HashloaderComponent from "@/components/Templates/hashloader";

const API_URL = process.env.NEXT_PUBLIC_URL;
const LIST_PAGE = "/autovyn/payroll/Employee_Exit_Process/Hod_View";

// Acheckbox (ShortName) jo value DB me save karta tha, wahi yahan rakhein.
const NOC_YES = 1;
const NOC_NO = 0;

// Fields jo HOD khud bharta hai.
const HOD_FIELDS = ["Left_Date", "HOD_Reason", "NOC_HOD", "HOD_Attachment"];

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/png", "image/jpeg", "application/pdf"];

/* ------------------------------ helpers ------------------------------ */

const getApiError = (error: any): string =>
  error?.response?.data?.Message ||
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong. Please try again.";

const warn = (title: string, text: string) =>
  Swal.fire({ icon: "warning", title, text });

const todayInput = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

// <input type="date"> ko sirf yyyy-mm-dd format chahiye.
const toDateValue = (value?: string) => {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

const getTenure = (value?: string) => {
  if (!value) return "-";
  const joining = new Date(value);
  if (Number.isNaN(joining.getTime())) return "-";

  const today = new Date();
  let months =
    (today.getFullYear() - joining.getFullYear()) * 12 +
    (today.getMonth() - joining.getMonth());
  if (today.getDate() < joining.getDate()) months--;
  months = Math.max(0, months);

  return `${Math.floor(months / 12)} yr ${months % 12} mo`;
};

// Calendar days from today to the proposed left date.
const getNoticeServed = (leftDate: string) => {
  if (!leftDate) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const left = new Date(`${leftDate}T00:00:00`);
  if (Number.isNaN(left.getTime())) return 0;
  return Math.max(0, Math.round((left.getTime() - today.getTime()) / 86400000));
};

const labelClass =
  "mb-2 block text-[13px] font-semibold text-slate-500 dark:text-slate-400";
const inputClass =
  "!h-[46px] !rounded-xl !border-slate-200 dark:!border-slate-700 !text-sm";
const readOnlyClass = `${inputClass} !bg-slate-50 dark:!bg-slate-800/60 cursor-default`;
const cardClass =
  "rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="break-words text-[15px] font-semibold text-slate-800 dark:text-slate-100">
        {value || "-"}
      </p>
    </div>
  );
}

// Option list me code ke against naam dhoondta hai.
const getLabel = (options: any[], value: any) =>
  options.find((o) => String(o.value) === String(value))?.label ?? value ?? "";

function RejectModal({ open, onClose, onConfirm, submitting }: any) {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (open) setReason("");
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className={`${cardClass} w-full max-w-md p-6 shadow-2xl`}>
        <h3 className="text-lg font-bold">Reject Exit Request</h3>
        <p className="mb-3 text-sm text-slate-500">
          Please provide a reason for rejection.
        </p>
        <textarea
          className="min-h-[90px] w-full rounded-xl border border-slate-200 bg-transparent p-3 text-sm dark:border-slate-700"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for rejection..."
        />
        <div className="mt-4 flex justify-end gap-3">
          <AButton type="button" variant="outline" onClick={onClose}>
            Cancel
          </AButton>
          <AButton
            type="button"
            variant="primary"
            disabled={!reason.trim() || submitting}
            onClick={() => onConfirm(reason.trim())}
          >
            {submitting ? "Rejecting..." : "Confirm Reject"}
          </AButton>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- page ------------------------------- */

function EmployeeExitByHODContent() {
  const user = useCurrentUser();
  const router = useRouter();
  const { formData, setFormData } = useFormData();

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [employeeOptions, setEmployeeOptions] = useState<any[]>([]);
  const [designations, setDesignations] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [showReject, setShowReject] = useState(false);

  const postApi = useCallback(
    (endpoint: string, payload: any) =>
      axios.post(`${API_URL}${endpoint}`, payload, {
        headers: { compcode: user?.Comp_Code, name: user?.name },
      }),
    [user?.Comp_Code, user?.name],
  );

  const showError = (error: any) => {
    console.error("Error:", error?.response?.data || error?.message);
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "error",
      title: getApiError(error),
      showConfirmButton: false,
      timer: 3000,
    });
  };

  const findMasters = async () => {
    try {
      const response = await postApi("/Emp_Exit/findMasters", {
        Loc_Code: user?.branch,
      });
      setDesignations(response.data?.data?.EMPLOYEEDESIGNATION || []);
      setDepartments(response.data?.data?.DIVISION || []);
    } catch (error) {
      showError(error);
    }
  };

  const findEmployees = async () => {
    try {
      const response = await postApi("/Emp_Exit/findhodbelowemp", {
        empcode: user?.EMPCODE,
        Loc_Code: user?.branch,
      });
      setEmployeeOptions(response.data?.data?.employee || []);
    } catch (error) {
      showError(error);
    }
  };

  // List page se double-click: exact Tran_id ka record
  const getDataByTran = async (Tran_id: any) => {
    try {
      setLoading(true);
      const response = await postApi("/Emp_Exit/getempdata", { Tran_id });
      setFormData({ ...response.data?.Result, Loc_Code: user?.branch });
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  // Naya exit: dropdown se employee select
  const getData = async (empCode: any) => {
    try {
      setLoading(true);
      const response = await postApi("/Emp_Exit/getempdata", {
        Emp_code: empCode,
      });
      const result = response.data?.Result;

      setFormData((prev: any) => {
        // purana response aaye to ignore karo
        if (String(prev?.Emp_Code) !== String(empCode)) return prev;

        const typed = Object.fromEntries(
          HOD_FIELDS.filter((key) => prev?.[key] !== undefined).map((key) => [
            key,
            prev[key],
          ]),
        );
        return {
          ...result,
          ...typed,
          Emp_Code: empCode,
          Loc_Code: user?.branch,
        };
      });

      if (result?.Status && result.Status != 0) {
        Swal.fire({
          icon: "info",
          title: "Info!",
          text: "This employee already has an active exit request.",
        });
      }
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.Comp_Code) return;
    findMasters();
    findEmployees();
    if (formData?.Tran_id) getDataByTran(formData.Tran_id);
  }, [user?.Comp_Code, user?.branch, user?.EMPCODE]);

  useEffect(() => {
    if (user?.Comp_Code && !formData?.Tran_id && formData?.Emp_Code) {
      getData(formData.Emp_Code);
    }
  }, [user?.Comp_Code, formData?.Emp_Code]);

  const alreadyHasRequest = !!formData?.Status && formData?.Status != 0;
  const leftDate = toDateValue(formData?.Left_Date);
  const noticeServed = getNoticeServed(leftDate);
  const nocChecked = ![NOC_NO, "0", "N", false].includes(
    formData?.NOC_HOD ?? NOC_YES,
  );

  const handleInputChange = (name: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleEmployeeChange = (name: string, value: any) => {
    if (String(value) === String(formData?.Emp_Code)) return;
    // Dusra employee chuna to pichhle employee ka data hata do
    if (formData?.Emp_Name) setAttachment(null);
    setFormData((prev: any) =>
      prev?.Emp_Name ? { [name]: value } : { ...prev, [name]: value },
    );
  };

  const uploadAttachment = async (file: File) => {
    try {
      setUploading(true);
      const body = new FormData();
      body.append("name", user?.name || "");
      body.append("Image", file);

      const result = await axios.post(`${API_URL}/Asset/uploadedImage`, body, {
        headers: {
          compcode: user?.Comp_Code,
          name: user?.name,
          token: user?.email,
        },
      });
      if (!result.data) throw new Error("Upload failed");

      handleInputChange("HOD_Attachment", result.data);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Document Uploaded Successfully",
        showConfirmButton: false,
        timer: 2000,
      });
    } catch (error) {
      setAttachment(null);
      showError(error);
    } finally {
      setUploading(false);
    }
  };

  const removeAttachment = () => {
    setAttachment(null);
    handleInputChange("HOD_Attachment", "");
  };

  const handleFileChange = (file: File | null) => {
    if (file && !ALLOWED_TYPES.includes(file.type)) {
      warn("Invalid file", "Only PNG, JPG, JPEG and PDF files are allowed.");
      return;
    }
    if (file && file.size > MAX_FILE_SIZE) {
      warn("File too large", "Attachment size must not exceed 5 MB.");
      return;
    }
    if (!file) {
      removeAttachment();
      return;
    }
    handleInputChange("HOD_Attachment", "");
    setAttachment(file);
    uploadAttachment(file);
  };

  const handleSubmit = async () => {
    if (!formData?.Emp_Code) {
      warn("Employee required", "Please select an employee.");
      return;
    }
    if (!formData?.Left_Date) {
      warn("Left date required", "Please select the proposed left date.");
      return;
    }
    if (!formData?.HOD_Reason?.trim()) {
      warn("Reason required", "Please enter the reason for exit.");
      return;
    }

    try {
      setLoading(true);
      const response = await postApi("/Emp_Exit/saveempexitByHOD", {
        formData: { ...formData, NOC_HOD: formData?.NOC_HOD ?? NOC_YES },
      });

      if (response.data?.Status == true) {
        await Swal.fire({
          icon: "success",
          title: "Success!",
          text: response.data.Message,
        });
        setFormData({});
        router.push(LIST_PAGE);
      } else {
        Swal.fire({
          icon: "info",
          title: "Info!",
          text: response.data?.Message,
        });
      }
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (reason: string) => {
    try {
      setLoading(true);
      const response = await postApi("/Emp_Exit/rejectEmpExit", {
        Tran_id: formData?.Tran_id,
        Reject_Reason: reason,
        Stage: "HOD",
      });
      setShowReject(false);

      if (response.data?.Status == true) {
        await Swal.fire({
          icon: "success",
          title: "Rejected",
          text: response.data.Message,
        });
        setFormData({});
        router.push(LIST_PAGE);
      } else {
        Swal.fire({
          icon: "info",
          title: "Info!",
          text: response.data?.Message,
        });
      }
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] p-3 text-slate-800 dark:bg-[#0b1220] dark:text-slate-100 sm:p-4">
      <HashloaderComponent isLoading={loading || uploading} />
      <RejectModal
        open={showReject}
        onClose={() => setShowReject(false)}
        onConfirm={handleReject}
        submitting={loading}
      />

      <div className="mx-auto max-w-[1600px] space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Raise exit for employee (HOD)
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 sm:text-base">
              Start an exit on behalf of someone in your team. It goes straight
              to HR as HOD-approved.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.45fr_1fr]">
          {/* Left: employee */}
          <div className={`${cardClass} p-5`}>
            <Eselect
              key={`emp-${formData?.Tran_id || formData?.Emp_Code || "new"}`}
              title="Employee"
              name="Emp_Code"
              option={employeeOptions}
              initialValue={formData?.Emp_Code}
              handleInputChange={handleEmployeeChange}
              disabled={!!formData?.Tran_id}
              placeholder="Select an employee..."
              className={inputClass}
            />
        

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Einput
                title="Employee Name"
                name="Emp_Name"
                type="text"
                readOnly
                value={formData?.Emp_Name || ""}
                className={readOnlyClass}
              />
              <Einput
                title="Mobile Number"
                name="Mobile_no"
                type="text"
                readOnly
                value={formData?.Mobile_no || ""}
                className={readOnlyClass}
              />
              <Einput
                title="Designation"
                name="Designation"
                type="text"
                readOnly
                value={getLabel(designations, formData?.Designation)}
                className={readOnlyClass}
              />
              <Einput
                title="Department"
                name="Department"
                type="text"
                readOnly
                value={getLabel(departments, formData?.Department)}
                className={readOnlyClass}
              />
              <Einput
                title="Joining Date"
                name="Joining_Date"
                type="date"
                readOnly
                value={toDateValue(formData?.Joining_Date)}
                className={readOnlyClass}
              />
              <Einput
                title="Address"
                name="Address"
                type="text"
                readOnly
                value={formData?.Address || ""}
                className={readOnlyClass}
              />
            </div>

            {formData?.Emp_Name && (
              <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60 sm:grid-cols-3">
                <Detail
                  label="Tenure"
                  value={getTenure(formData.Joining_Date)}
                />
                <Detail
                  label="Notice period"
                  value={
                    formData.Notice_Period != null
                      ? `${formData.Notice_Period} days`
                      : "-"
                  }
                />
                <Detail label="Email" value={formData.Email} />
              </div>
            )}
          </div>

          {/* Right: exit details */}
          <div className={`${cardClass} overflow-hidden`}>
            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h2 className="text-[17px] font-bold text-slate-900 dark:text-white">
                Exit details
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Sent to HR as already approved by you.
              </p>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end">
                <div className="w-full">
                  <Einput
                    title="Proposed left date"
                    redlabel="*"
                    name="Left_Date"
                    type="date"
                    min={todayInput()}
                    value={leftDate}
                    handleInputChange={handleInputChange}
                    className={inputClass}
                  />
                </div>
                <div className="w-full">
                  <Einput
                    title="Notice served"
                    name="Notice_Served"
                    type="text"
                    value={
                      leftDate && formData?.Emp_Name
                        ? `${noticeServed} days`
                        : "—"
                    }
                    readOnly
                    className={`${readOnlyClass} cursor-default`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Reason for exit <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={formData?.HOD_Reason || ""}
                  onChange={(e) =>
                    handleInputChange("HOD_Reason", e.target.value)
                  }
                  placeholder="e.g. Employee resigned over email on 5 Dec, relocating to Pune."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-indigo-900"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 px-5 py-3 dark:border-slate-700">
                <input
                  type="checkbox"
                  checked={nocChecked}
                  onChange={(e) =>
                    handleInputChange(
                      "NOC_HOD",
                      e.target.checked ? NOC_YES : NOC_NO,
                    )
                  }
                  className="mt-1 h-5 w-5 cursor-pointer accent-blue-600"
                />
                <span>
                  <span className="block text-[15px] font-semibold text-slate-800 dark:text-slate-100">
                    NOC (No Objection Certificate)
                  </span>
                  <span className="block text-sm text-slate-500 dark:text-slate-400">
                    Give your NOC as the HOD now.
                  </span>
                </span>
              </label>

              <div>
                <label className={labelClass}>
                  Attachment <span className="font-normal">(optional)</span>
                </label>
                <DocumentFileUpload
                  file={attachment}
                  onChange={handleFileChange}
                  accept="image/png, image/jpeg, application/pdf"
                  variant="card"
                  icon={
                    <Upload className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  }
                  placeholder="Upload image or PDF"
                  subtitle="PNG, JPG, JPEG, PDF · up to 5 MB"
                  className="[&>div]:!min-h-[114px]"
                />
                {(attachment || formData?.HOD_Attachment) && (
                  <div className="mt-2 flex justify-between gap-3 text-xs font-semibold">
                    <span className="text-emerald-600">
                      {uploading ? "Uploading..." : "Attachment added"}
                    </span>
                    <button
                      type="button"
                      onClick={removeAttachment}
                      className="text-rose-600 hover:underline"
                    >
                      Remove attachment
                    </button>
                  </div>
                )}
              </div>

              {alreadyHasRequest && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700 dark:border-amber-800/40 dark:bg-amber-900/20 dark:text-amber-300">
                  This employee already has an active exit request (Status:{" "}
                  {formData?.Status}).
                </p>
              )}

              <AButton
                type="button"
                variant="primary"
                loading={loading}
                disabled={loading || uploading || alreadyHasRequest}
                onClick={handleSubmit}
                className="w-full justify-center !h-[50px] !rounded-xl !bg-[#4f46e5] !text-[15px] font-bold hover:!bg-[#4338ca]"
              >
                Send to HR
              </AButton>

              {formData?.Tran_id && !alreadyHasRequest && (
                <AButton
                  type="button"
                  variant="outline"
                  onClick={() => setShowReject(true)}
                  className="w-full justify-center !h-[46px] !rounded-xl !text-rose-600"
                >
                  Reject
                </AButton>
              )}

              <p className="text-[13px] text-slate-500 dark:text-slate-400">
                HR is alerted on WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EmployeeExitByHOD() {
  return (
    <FormDataProvider>
      <EmployeeExitByHODContent />
    </FormDataProvider>
  );
}
