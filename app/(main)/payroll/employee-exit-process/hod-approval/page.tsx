
"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import {
  Upload,
  Check,
  X,
} from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import ATextArea from "@/components/atoms/textArea";
import DocumentFileUpload from "@/components/atoms/Documentupload";
import HashloaderComponent from "@/components/Templates/hashloader";
import { useFormData } from "../raise-exit-for-employee/Context/FormDataContext";

const API_URL = process.env.NEXT_PUBLIC_URL;

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/png",
  "image/jpeg",
  "application/pdf",
];

const cardClass =
  "rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";

const formatDate = (value: any) => {
  if (!value) return "-";

  const dateString = String(value).split("T")[0];

  if (!dateString || dateString === "null") return "-";

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getDateValue = (value: any) => {
  if (!value) return "";

  return String(value).includes("T")
    ? String(value).split("T")[0]
    : String(value).slice(0, 10);
};

const getText = (...values: any[]) => {
  const value = values.find(
    (item) =>
      item !== null &&
      item !== undefined &&
      String(item).trim() !== ""
  );

  return value === undefined ? "-" : String(value);
};

const getTenure = (joiningDate: any) => {
  if (!joiningDate) return "-";

  const joining = new Date(`${getDateValue(joiningDate)}T00:00:00`);

  if (Number.isNaN(joining.getTime())) return "-";

  const today = new Date();

  let years = today.getFullYear() - joining.getFullYear();
  let months = today.getMonth() - joining.getMonth();

  if (today.getDate() < joining.getDate()) {
    months--;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  if (years < 0) return "-";

  return `${years} yr ${months} mo`;
};

const getInitials = (name: string) => {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "EM"
  );
};

const STATUS_LABEL: any = {
  1: {
    text: "Pending HOD Approval",
    color: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  },
  2: {
    text: "Pending HR Approval",
    color: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  },
  3: {
    text: "Completed",
    color: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  },
  4: {
    text: "Rejected",
    color: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  },
  0: {
    text: "Pending",
    color: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  },
};

function StatusBadge({ status }: { status: any }) {
  const statusInfo = STATUS_LABEL[String(status)] || {
    text: "Unknown Status",
    color: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-sm font-semibold ${statusInfo.color}`}
    >
      {statusInfo.text}
    </span>
  );
}

export default function HodApproval() {
  const router = useRouter();
  const user = useCurrentUser();

  // const { formData, setFormData } = useFormData();
const { formData, setFormData } = useFormData();
  const [loading, setLoading] = useState(false);
  const [remark, setRemark] = useState("");
  const [noc, setNoc] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);

  const currentData = formData || {};

  const headers = {
    compcode: user?.Comp_Code,
    name: user?.name,
  };
const isPending =
  Number(currentData?.Status) === 1 &&
  currentData?.readOnly !== true;

  const employeeName = getText(currentData?.Emp_Name);
  const employeeCode = getText(currentData?.Emp_Code);

  const designation = getText(
    currentData?.Designation,
    currentData?.Designation_Name
  );

  const department = getText(
    currentData?.Department_label,
    currentData?.Department_Name,
    currentData?.Department
  );

  const branch = getText(
    currentData?.Branch_Name,
    currentData?.Loc_Name,
    currentData?.Branch,
    currentData?.Loc_Code
  );

  const joiningDate = formatDate(currentData?.Joining_Date);
  const leftDate = formatDate(currentData?.Left_Date);
  const relievingDate = formatDate(currentData?.Relieving_Date);

  const requestDate = formatDate(
    currentData?.Created_Date ||
    currentData?.Create_Date ||
    currentData?.Entry_Date ||
    currentData?.Request_Date
  );

  const noticePeriod = currentData?.Notice_Period
    ? `${currentData.Notice_Period} days`
    : "-";

  const statusInfo =
    STATUS_LABEL[String(currentData?.Status)] || STATUS_LABEL[1];

  // Context data change hone par existing HOD remark aur NOC set karein
useEffect(() => {
  setRemark(currentData?.HOD_Reason || "");

  setNoc(
    currentData?.NOC_HOD === true ||
    currentData?.NOC_HOD === 1 ||
    currentData?.NOC_HOD === "1"
  );
}, [
  currentData?.Tran_id,
  currentData?.HOD_Reason,
  currentData?.NOC_HOD,
]);

  const handleInputChange = (name: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      [name]: value,
    }));
  };

  // HOD Attachment Upload
  const handleAttachment = async (file: File | null) => {
    if (!isPending) return;

    if (!file) {
      setAttachment(null);
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid File",
        text: "Only PNG, JPG, JPEG and PDF files are allowed.",
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      Swal.fire({
        icon: "warning",
        title: "File Too Large",
        text: "Attachment size must not exceed 5 MB.",
      });
      return;
    }

    try {
      setLoading(true);

      const fd = new FormData();

      fd.append("name", user?.name || "");
      fd.append("Image", file);

      const response = await axios.post(
        `${API_URL}/Asset/uploadedImage`,
        fd,
        {
          headers: {
            ...headers,
            token: user?.email,
          },
        }
      );

      if (
        response?.data === null ||
        response?.data === undefined ||
        response?.data === ""
      ) {
        throw new Error("Attachment upload response is empty.");
      }

      setAttachment(file);

      setFormData((prev: any) => ({
        ...prev,
        HOD_Attachment: response.data,
      }));

      Swal.fire({
        icon: "success",
        title: "Uploaded",
        text: "HOD attachment uploaded successfully.",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error: any) {
      console.error(
        "HOD Attachment Upload Error:",
        error?.response?.data || error?.message
      );

      Swal.fire({
        icon: "error",
        title: "Upload Failed",
        text:
          error?.response?.data?.Message ||
          error?.message ||
          "Attachment upload failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  // Approve and Send to HR
  const handleApprove = async () => {
    if (!isPending) {
      Swal.fire({
        icon: "info",
        title: "Information",
        text: "This request is no longer pending at HOD stage.",
      });
      return;
    }

    if (!remark.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Remark Required",
        text: "Please enter HOD remark before approving.",
      });
      return;
    }

    if (remark.trim().length <= 1) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Remark",
        text: "HOD remark must be more than 1 character.",
      });
      return;
    }

    const confirmation = await Swal.fire({
      icon: "question",
      title: "Approve Exit Request?",
      text: "This request will be forwarded to HR for further clearance.",
      showCancelButton: true,
      confirmButtonText: "Yes, Approve",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#16a34a",
    });

    if (!confirmation.isConfirmed) return;

    setLoading(true);

    try {
      const payload = {
        ...currentData,
        HOD_Reason: remark.trim(),
        NOC_HOD: noc ? 1 : 0,
        HOD_Attachment: currentData?.HOD_Attachment || "",
      };

      const response = await axios.post(
        `${API_URL}/Emp_Exit/saveempexitByHOD`,
        {
          formData: payload,
        },
        {
          headers,
        }
      );

      if (response?.data?.Status === true) {
        await Swal.fire({
          icon: "success",
          title: "Success!",
          text:
            response?.data?.Message ||
            "Exit request approved and sent to HR successfully.",
        });

        router.push(
          "/autovyn/payroll/Employee_Exit_Process/Hod_View"
        );
      } else {
        Swal.fire({
          icon: "info",
          title: "Information",
          text:
            response?.data?.Message ||
            "Unable to approve exit request.",
        });
      }
    } catch (error: any) {
      console.error(
        "HOD Approval Error:",
        error?.response?.data || error?.message
      );

      Swal.fire({
        icon: "error",
        title: "Approval Failed",
        text:
          error?.response?.data?.Message ||
          "An error occurred while approving the request.",
      });
    } finally {
      setLoading(false);
    }
  };

  // Reject Exit Request
  const handleReject = async () => {
    if (!isPending) {
      Swal.fire({
        icon: "info",
        title: "Information",
        text: "This request is no longer pending at HOD stage.",
      });
      return;
    }

    if (!remark.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Remark Required",
        text: "Please enter the reason for rejection.",
      });
      return;
    }

    if (remark.trim().length <= 1) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Remark",
        text: "Rejection reason must be more than 1 character.",
      });
      return;
    }

    const confirmation = await Swal.fire({
      icon: "warning",
      title: "Reject Exit Request?",
      text: "Are you sure you want to reject this request?",
      showCancelButton: true,
      confirmButtonText: "Yes, Reject",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
    });

    if (!confirmation.isConfirmed) return;

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/Emp_Exit/rejectEmpExit`,
        {
          Tran_id: currentData?.Tran_id,
          Reject_Reason: remark.trim(),
          Stage: "HOD",
        },
        {
          headers,
        }
      );

      if (response?.data?.Status === true) {
        await Swal.fire({
          icon: "success",
          title: "Rejected!",
          text:
            response?.data?.Message ||
            "Exit request has been rejected.",
        });

        router.push(
          "/autovyn/payroll/Employee_Exit_Process/Hod_View"
        );
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text:
            response?.data?.Message ||
            "Failed to reject exit request.",
        });
      }
    } catch (error: any) {
      console.error(
        "HOD Rejection Error:",
        error?.response?.data || error?.message
      );

      Swal.fire({
        icon: "error",
        title: "Rejection Failed",
        text:
          error?.response?.data?.Message ||
          "An error occurred while rejecting the request.",
      });
    } finally {
      setLoading(false);
    }
  };

  // Case history stepper data
  const steps = [
    {
      title: "Request",
      subtitle: `${employeeName} · ${requestDate}`,
      status: "completed",
    },
    {
      title: "HOD approval",
      subtitle: isPending
        ? "Waiting for HOD decision"
        : "HOD stage processed",
      status: isPending ? "active" : "completed",
    },
    {
      title: "HR clearance",
      subtitle: Number(currentData?.Status) >= 2
        ? "Processed"
        : "Pending",
      status: Number(currentData?.Status) >= 2
        ? "completed"
        : "pending",
    },
    {
      title: "Full & final",
      subtitle: "HR",
      status: Number(currentData?.Status) === 3
        ? "completed"
        : "pending",
    },
    {
      title: "CEO approval",
      subtitle: "Pending",
      status: Number(currentData?.Status) === 3
        ? "completed"
        : "pending",
    },
    {
      title: "Exit complete",
      subtitle: relievingDate,
      status: Number(currentData?.Status) === 3
        ? "completed"
        : "pending",
    },
  ];

  const Detail = ({
    label,
    value,
  }: {
    label: string;
    value: any;
  }) => (
    <div className="min-w-0">
      <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-0.5 break-words text-[15px] font-semibold text-slate-800 dark:text-slate-100">
        {value || "-"}
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] p-3 text-slate-800 dark:bg-[#0b1220] dark:text-slate-100 sm:p-5">
      <HashloaderComponent isLoading={loading} />

      <div className="mx-auto max-w-[1600px] space-y-5">

        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                HOD approval
              </h1>

             
            </div>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Review the employee's request and record the HOD decision.
            </p>
          </div>

        
        </div>

        {/* Approval Stepper */}
        <div className={`${cardClass} overflow-hidden p-4`}>
          <div className="grid grid-cols-3 gap-y-5 md:grid-cols-6">
            {steps.map((step, index) => {
              const completed = step.status === "completed";
              const active = step.status === "active";

              return (
                <div key={step.title} className="min-w-0">
                  <div className="flex items-center">
                    <div
                      className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${
                        completed
                          ? "border-green-600 bg-green-600 text-white"
                          : active
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900"
                      }`}
                    >
                      {completed ? <Check size={18} /> : index + 1}
                    </div>

                    {index !== steps.length - 1 && (
                      <div
                        className={`h-[3px] w-full ${
                          completed
                            ? "bg-green-600"
                            : "bg-slate-200 dark:bg-slate-700"
                        }`}
                      />
                    )}
                  </div>

                  <div className="mt-2 pr-2">
                    <p
                      className={`text-sm font-bold ${
                        active
                          ? "text-indigo-700 dark:text-indigo-400"
                          : "text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {step.title}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {step.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.4fr_1fr]">

          <div className="space-y-5">

            {/* Employee Details */}
            <div className={`${cardClass} p-5`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-lg font-bold text-indigo-600 dark:bg-indigo-950">
                    {getInitials(employeeName)}
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      {employeeName}
                    </h2>

                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                      {employeeCode} · {designation} · {department} · {branch}
                    </p>
                  </div>
                </div>

                <StatusBadge status={currentData?.Status} />
              </div>

              <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2 dark:bg-slate-800/50">
                <Detail
                  label="Joining date"
                  value={joiningDate}
                />

                <Detail
                  label="Tenure"
                  value={getTenure(currentData?.Joining_Date)}
                />

                <Detail
                  label="Notice period"
                  value={noticePeriod}
                />

                <Detail
                  label="Email"
                  value={currentData?.Email}
                />

                <Detail
                  label="Mobile"
                  value={currentData?.Mobile_no}
                />

                <Detail
                  label="Address"
                  value={currentData?.Address}
                />
              </div>
            </div>

            {/* Case History */}
            <div className={`${cardClass} p-5`}>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Case history
              </h2>

              <div className="relative mt-5 space-y-6 border-l-2 border-slate-200 pl-5 dark:border-slate-700">

                {/* Employee Request */}
                <div className="relative">
                  <span className="absolute -left-[27px] top-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 ring-4 ring-white dark:ring-slate-900" />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-white">
                        Employee's request
                      </span>

                      <span className="ml-2 text-sm text-slate-500">
                        {employeeName} · {requestDate}
                      </span>
                    </div>

                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600 dark:bg-indigo-950">
                      Submitted
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Detail
                      label="Proposed left date"
                      value={leftDate}
                    />

                    <Detail
                      label="Notice period"
                      value={noticePeriod}
                    />

                    <Detail
                      label="Relieving date"
                      value={relievingDate}
                    />
                  </div>

                  <div className="mt-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                    <Detail
                      label="Reason for exit"
                      value={currentData?.Emp_Reason}
                    />
                  </div>

                  <div className="mt-3">
                    <Detail
                      label="Employee feedback"
                      value={currentData?.Exit_Feedback}
                    />
                  </div>

                  {currentData?.Emp_Attachment && (
                    <div className="mt-3">
                      <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">
                        Employee attachment
                      </p>

                      <a
                        href={`https://erp.autovyn.com/backend/fetch?filePath=${currentData.Emp_Attachment}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        <Upload size={15} />
                        View employee attachment
                      </a>
                    </div>
                  )}
                </div>

                {/* HOD Approval */}
                <div className="relative">
                  <span
                    className={`absolute -left-[27px] top-1 h-4 w-4 rounded-full border-2 ${
                      isPending
                        ? "border-indigo-500 bg-white dark:bg-slate-900"
                        : "border-green-600 bg-green-600"
                    } ring-4 ring-white dark:ring-slate-900`}
                  />

                  <p className="font-bold text-slate-800 dark:text-white">
                    HOD approval
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {isPending
                      ? "Waiting for HOD decision"
                      : "HOD stage processed"}
                  </p>

                  {currentData?.HOD_Reason && (
                    <div className="mt-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                      <Detail
                        label="HOD remark"
                        value={currentData?.HOD_Reason}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* HOD Decision */}
          <div className={`${cardClass} overflow-hidden`}>
            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h2 className="text-[17px] font-bold">
                HOD decision
              </h2>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Your remark is shared with HR and the employee.
              </p>
            </div>

            <div className="space-y-5 p-5">

              {/* Remark */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-600 dark:text-slate-300">
                  HOD remark <span className="text-red-500">*</span>
                </label>

                <ATextArea
                  title=""
                  name="HOD_Remark"
                  rows={5}
                  value={remark}
                  handleInputChange={(
                    name: string,
                    value: string
                  ) => setRemark(value)}
                  disabled={!isPending}
                  placeholder="Enter your HOD remark..."
                  className="w-full rounded-xl border border-slate-200 bg-white text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              {/* NOC */}
              <label
                className={`flex items-start gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-700 ${
                  isPending
                    ? "cursor-pointer"
                    : "cursor-not-allowed opacity-70"
                }`}
              >
                <input
                  type="checkbox"
                  checked={noc}
                  disabled={!isPending}
                  onChange={(e) => setNoc(e.target.checked)}
                  className="mt-0.5 h-5 w-5 accent-indigo-600"
                />

                <span>
                  <span className="block text-sm font-bold text-slate-800 dark:text-white">
                    NOC (No Objection Certificate)
                  </span>

                  <span className="mt-1 block text-sm leading-5 text-slate-500 dark:text-slate-400">
                    Nothing pending from the employee in your department.
                  </span>
                </span>
              </label>

              {/* Attachment */}
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  Attachment (optional)
                </p>

                <DocumentFileUpload
                  file={attachment}
                  onChange={handleAttachment}
                  accept="image/png, image/jpeg, application/pdf"
                  variant="card"
                  icon={
                    <Upload className="h-5 w-5 text-indigo-600" />
                  }
                  placeholder="Upload image or PDF"
                  subtitle="PNG, JPG, JPEG, PDF · up to 5 MB"
                  className="[&>div]:!min-h-[110px]"
                  disabled={!isPending || loading}
                />

                {currentData?.HOD_Attachment && (
                  <a
                    href={`https://erp.autovyn.com/backend/fetch?filePath=${currentData.HOD_Attachment}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block break-all text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    View uploaded HOD attachment
                  </a>
                )}
              </div>

              {/* Actions */}
              {isPending ? (
                <div className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:grid-cols-2">
                  <AButton
                    type="button"
                    variant="outline"
                    disabled={loading}
                    onClick={handleReject}
                    className="!h-12 w-full justify-center !rounded-xl !border-red-200 !text-red-600 hover:!bg-red-50 dark:!border-red-900 dark:!text-red-400"
                  >
                    <X size={17} className="mr-2" />
                    Reject Request
                  </AButton>

                  <AButton
                    type="button"
                    variant="primary"
                    disabled={loading}
                    onClick={handleApprove}
                    className="!h-12 w-full justify-center !rounded-xl !bg-green-600 !font-bold hover:!bg-green-700"
                  >
                    <Check size={17} className="mr-2" />
                    Approve & Send to HR
                  </AButton>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Request Processed
                  </p>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    This request has already moved past the HOD stage and cannot be edited here.
                  </p>
                </div>
              )}

              <p className="text-center text-xs text-slate-400">
                Please review all details before recording your decision.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
