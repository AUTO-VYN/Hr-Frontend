"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { Upload } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import ATextArea from "@/components/atoms/textArea";
import DocumentFileUpload from "@/components/atoms/Documentupload";
import HashloaderComponent from "@/components/Templates/hashloader";

const API_URL = process.env.NEXT_PUBLIC_URL;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/png", "image/jpeg", "application/pdf"];

const inputClass =
  "!h-[40px] !rounded-lg !border-slate-200 dark:!border-slate-700 !text-sm";

const readOnlyClass = `${inputClass} !bg-slate-50 dark:!bg-slate-800/60 cursor-default`;

const cardClass =
  "rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";

const toDateValue = (value?: any) => {
  if (!value) return "";

  const dateValue = String(value);
  return dateValue.includes("T")
    ? dateValue.split("T")[0]
    : dateValue.slice(0, 10);
};

const getLabel = (options: any[], value: any) => {
  if (value === null || value === undefined || value === "") return "";

  const option = options.find((item) => {
    const optionValue =
      item?.value ??
      item?.Code ??
      item?.code ??
      item?.UTD ??
      item?.utd ??
      item?.Desg_Code ??
      item?.Div_Code;

    return String(optionValue) === String(value);
  });

  return (
    option?.label ??
    option?.Desig_Name ??
    option?.DESIGNATION ??
    option?.Desg_Name ??
    option?.Division_Name ??
    option?.DIVISION ??
    option?.name ??
    value
  );
};

const warn = (text: string) =>
  Swal.fire({
    icon: "warning",
    title: "Warning",
    text,
  });

const getEmployeeData = (response: any) => {
  const result = response?.data?.Result ?? response?.data?.data?.Result;

  if (Array.isArray(result)) return result[0] || {};
  return result || {};
};

const getRelievingDate = (leftDate: any, noticePeriod: any) => {
  if (!leftDate) return "";

  const days = Number(noticePeriod);

  if (!Number.isFinite(days)) return "";

  const date = new Date(`${toDateValue(leftDate)}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "";

  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function EmployeeExitProcess() {
  const user = useCurrentUser();

  const [formData, setFormData] = useState<any>({
    Emp_Name: "",
    Emp_Code: "",
    Email: "",
    Mobile_no: "",
    Designation: "",
    Department: "",
    Address: "",
    Joining_Date: "",
    Left_Date: "",
    Exit_Feedback: "",
    Notice_Period: "",
    Emp_Reason: "",
    Emp_Attachment: "",
    Status: null,
    Loc_Code: user?.branch || "",
    Create_by: user?.name || "",
    Relieving_Date: "",
  });

  const [loading, setLoading] = useState(false);
  const [designations, setDesignations] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [attachment, setAttachment] = useState<File | null>(null);

  const headers = {
    compcode: user?.Comp_Code,
    name: user?.name,
  };

  // Status set hone ke baad form lock rahega
  const isLocked =
    formData?.Status !== null &&
    formData?.Status !== undefined &&
    formData?.Status !== "";

  // Common input handler
  const handleInputChange = (name: string, value: any) => {
    setFormData((prev: any) => {
      const updated = {
        ...prev,
        [name]: value,
      };

      // Left Date change hone par Relieving Date calculate karein
      if (name === "Left_Date") {
        updated.Relieving_Date = getRelievingDate(value, prev?.Notice_Period);
      }

      // Notice Period change hone par bhi Relieving Date calculate karein
      if (name === "Notice_Period") {
        updated.Relieving_Date = getRelievingDate(prev?.Left_Date, value);
      }

      return updated;
    });
  };

  // Employee aur Masters load
  const loadData = async () => {
    try {
      setLoading(true);

      const [masters, employee] = await Promise.all([
        axios.post(
          `${API_URL}/Emp_Exit/findMasters`,
          {
            Loc_Code: user?.branch,
          },
          {
            headers,
          },
        ),

        axios.post(
          `${API_URL}/Emp_Exit/getempdata`,
          {
            Emp_code: user?.EMPCODE,
          },
          {
            headers,
          },
        ),
      ]);

      const masterData = masters?.data?.data || {};

      setDesignations(masterData?.EMPLOYEEDESIGNATION || []);
      setDepartments(masterData?.DIVISION || []);

      const employeeData = getEmployeeData(employee);

      const leftDate = toDateValue(employeeData?.Left_Date);

      const relievingDate =
        employeeData?.Relieving_Date ||
        getRelievingDate(leftDate, employeeData?.Notice_Period);

      setFormData({
        ...employeeData,
        Emp_Code: employeeData?.Emp_Code || user?.EMPCODE,
        Loc_Code: employeeData?.Loc_Code || user?.branch,
        Create_by: employeeData?.Create_by || user?.name,
        Left_Date: leftDate,
        Relieving_Date: toDateValue(relievingDate),
      });
    } catch (error: any) {
      console.error(
        "Employee Exit Load Error:",
        error?.response?.data || error?.message,
      );

      Swal.fire({
        icon: "error",
        title: "Error",
        text: error?.response?.data?.Message || "Employee data load nahi hua.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code && user?.EMPCODE) {
      loadData();
    }
  }, [user?.Comp_Code, user?.EMPCODE]);

  // Attachment upload
  const handleFileChange = async (file: File | null) => {
    if (isLocked) return;

    if (!file) {
      setAttachment(null);
      handleInputChange("Emp_Attachment", "");
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      warn("Only PNG, JPG, JPEG and PDF files are allowed.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      warn("Attachment size must not exceed 5 MB.");
      return;
    }

    try {
      setLoading(true);

      const body = new FormData();

      body.append("name", user?.name || "");
      body.append("Image", file);

      const result = await axios.post(`${API_URL}/Asset/uploadedImage`, body, {
        headers: {
          ...headers,
          token: user?.email,
        },
      });

      if (
        result?.data === null ||
        result?.data === undefined ||
        result?.data === ""
      ) {
        throw new Error("Upload response is empty.");
      }

      setAttachment(file);
      handleInputChange("Emp_Attachment", result.data);

      Swal.fire({
        icon: "success",
        title: "Uploaded",
        text: "Attachment uploaded successfully.",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error: any) {
      console.error(
        "Attachment Upload Error:",
        error?.response?.data || error?.message,
      );

      warn(
        error?.response?.data?.Message ||
          error?.message ||
          "Attachment upload failed.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Asset page open
  const handleAsset = () => {
    const url = `${API_URL}/asset/AssetViewEmployeeMaster?compcode=${user?.Comp_Code}&EmpCode=${formData?.Emp_Code}`;

    window.open(url, "_blank");
  };

  // Submit Exit Request
  const handleSubmit = async () => {
    if (isLocked) {
      warn("Exit request already submitted. You cannot modify it.");
      return;
    }

    if (!formData?.Emp_Reason?.trim()) {
      warn("Please enter the reason for exit.");
      return;
    }

    if (formData.Emp_Reason.trim().length <= 1) {
      warn("Please enter a valid reason for exit.");
      return;
    }

    if (!formData?.Left_Date) {
      warn("Please select the proposed left date.");
      return;
    }

    if (formData?.Exit_Feedback && formData.Exit_Feedback.trim().length <= 1) {
      warn("Please enter valid exit feedback.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...formData,
        Emp_Code: user?.EMPCODE,
        Loc_Code: user?.branch,
        Create_by: user?.name,
        Left_Date: toDateValue(formData?.Left_Date),
        Relieving_Date: toDateValue(formData?.Relieving_Date),
      };

      const response = await axios.post(
        `${API_URL}/Emp_Exit/saveempexit`,
        payload,
        {
          headers,
        },
      );

      if (response?.data?.Status === false) {
        Swal.fire({
          icon: "info",
          title: "Information",
          text:
            response?.data?.Message || "Exit request could not be submitted.",
        });

        return;
      }

      await Swal.fire({
        icon: "success",
        title: "Success",
        text: response?.data?.Message || "Exit request submitted successfully.",
        confirmButtonText: "OK",
      });

      setAttachment(null);

      await loadData();
    } catch (error: any) {
      console.error(
        "Employee Exit Submit Error:",
        error?.response?.data || error?.message,
      );

      Swal.fire({
        icon: "error",
        title: "Error",
        text: error?.response?.data?.Message || "Exit request submit nahi hua.",
      });
    } finally {
      setLoading(false);
    }
  };

  const statusText = {
    1: "Pending HOD Approval",
    2: "Pending HR Approval",
    3: "Completed",
  } as Record<string, string>;

  return (
    <div className="min-h-screen bg-[#f8fafc] p-3 text-slate-800 dark:bg-[#0b1220] dark:text-slate-100 sm:p-4">
      <HashloaderComponent isLoading={loading} />

      <div className="mx-auto max-w-[1600px] space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Employee exit process
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Check your details and submit your exit request.
            </p>

            {isLocked && (
              <div className="mt-2 inline-flex rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                {statusText[String(formData?.Status)] ||
                  "Exit request already submitted"}
              </div>
            )}
          </div>

       
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.45fr_1fr]">
          {/* Employee Details */}
          <div className={`${cardClass} p-5`}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ["Employee Code", "Emp_Code", formData?.Emp_Code],
                ["Employee Name", "Emp_Name", formData?.Emp_Name],
                ["Email", "Email", formData?.Email],
                ["Mobile Number", "Mobile_no", formData?.Mobile_no],
                [
                  "Designation",
                  "Designation",
                  getLabel(designations, formData?.Designation),
                ],
                [
                  "Department",
                  "Department",
                  getLabel(departments, formData?.Department),
                ],
                [
                  "Joining Date",
                  "Joining_Date",
                  toDateValue(formData?.Joining_Date),
                ],
                ["Address", "Address", formData?.Address],
              ].map(([title, name, value]) => (
                <Einput
                  key={String(name)}
                  title={String(title)}
                  name={String(name)}
                  type={name === "Joining_Date" ? "date" : "text"}
                  readOnly
                  value={value || ""}
                  className={readOnlyClass}
                />
              ))}
            </div>
          </div>

          {/* Exit Details */}
          <div className={`${cardClass} overflow-hidden`}>
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="text-[17px] font-bold">Exit details</h2>

                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Reason, dates and feedback.
                </p>
              </div>

              <AButton
                type="button"
                variant="outline"
                onClick={handleAsset}
                className="!h-10 !rounded-xl !px-4"
              >
                Asset
              </AButton>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Einput
                  title="Proposed Left Date"
                  redlabel="*"
                  name="Left_Date"
                  type="date"
                  value={toDateValue(formData?.Left_Date)}
                  handleInputChange={handleInputChange}
                  readOnly={isLocked}
                  className={inputClass}
                />

                <Einput
                  title="Notice Period"
                  name="Notice_Period"
                  type="number"
                  value={formData?.Notice_Period ?? ""}
                  handleInputChange={handleInputChange}
                  readOnly={isLocked}
                  className={inputClass}
                />
              </div>

              <ATextArea
                title="Reason for Exit *"
                name="Emp_Reason"
                rows={4}
                value={formData?.Emp_Reason || ""}
                handleInputChange={handleInputChange}
                readOnly={isLocked}
                placeholder="Please provide detailed reason for separation..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700"
              />

              <Einput
                title="Relieving Date"
                name="Relieving_Date"
                type="date"
                readOnly
                value={toDateValue(formData?.Relieving_Date)}
                className={readOnlyClass}
              />

              <Einput
                title="Exit Feedback"
                name="Exit_Feedback"
                type="text"
                value={formData?.Exit_Feedback || ""}
                handleInputChange={handleInputChange}
                readOnly={isLocked}
                className={inputClass}
              />

              <div>
                <p className="mb-2 text-[13px] font-semibold text-slate-500">
                  Attachment (optional)
                </p>

                <DocumentFileUpload
                  file={attachment}
                  onChange={handleFileChange}
                  accept="image/png, image/jpeg, application/pdf"
                  variant="card"
                  icon={<Upload className="h-5 w-5 text-indigo-600" />}
                  placeholder="Upload image or PDF"
                  subtitle="PNG, JPG, JPEG, PDF · up to 5 MB"
                  className="[&>div]:!min-h-[114px]"
                />

                {formData?.Emp_Attachment && (
                  <p className="mt-2 break-all text-xs text-slate-500">
                    Uploaded attachment: {String(formData.Emp_Attachment)}
                  </p>
                )}
              </div>

              <AButton
                type="button"
                variant="primary"
                disabled={loading || isLocked}
                onClick={handleSubmit}
                className="w-full justify-center !h-[50px] !rounded-xl !bg-[#4f46e5] !text-[15px] font-bold hover:!bg-[#4338ca]"
              >
                {isLocked ? "Exit Request Submitted" : "Submit Exit Request"}
              </AButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
